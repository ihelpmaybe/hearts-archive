/** Sync / local library / open-by-hash — peeled from archiveLoad. */
import type { Hash } from "viem";
import {
  dedupeBySha256,
  dedupeFrontBids,
  dedupeLikes,
  listArchiveFromAuthor,
  listSinkBundle,
  type FrontBidEntry,
  type LikeEntry,
} from "./archive";
import { listCatalog, upsertCatalog } from "./catalog";
import { loadLocalCatalog } from "./catalogLocal";
import { listCachedLikes, upsertCachedLikes } from "./likesCache";
import { computeSyncLimits } from "./syncLimits";
import { listShelf, mergeShelfAndRemote } from "./shelf";
import type { LoadHost } from "./archiveLoadHost";

export async function loadLocalLibrary(h: LoadHost) {
  h.setBrowsing(true);
  h.setBrowseError(null);
  try {
    const shelf = listShelf();
    const [staticCat, idbCat] = await Promise.all([
      loadLocalCatalog(),
      listCatalog(),
    ]);
    const base = dedupeBySha256(
      mergeShelfAndRemote(mergeShelfAndRemote(shelf, staticCat), idbCat),
    );
    h.setEntries(base);
    const cachedLikes = await listCachedLikes();
    if (cachedLikes.length) {
      h.setLikes((prev: LikeEntry[]) =>
        dedupeLikes([...cachedLikes, ...prev]),
      );
    }
  } finally {
    h.setBrowsing(false);
    void h.refreshRecentLocal();
  }
}

export async function refreshLibrary(
  h: LoadHost,
  opts?: { mode?: "manual" | "publish" },
) {
  const mode = opts?.mode ?? "manual";
  let lastSyncMs = 0;
  try {
    lastSyncMs = Number(
      localStorage.getItem("hearts-archive-last-sync") || "0",
    );
    if (lastSyncMs && Date.now() - lastSyncMs < 20_000) {
      if (mode === "manual") {
        h.setCiteMsg("Sync cooling down — try again in a few seconds");
      }
      return;
    }
  } catch {
    /* */
  }
  h.setBrowsing(true);
  h.setBrowseError(null);
  const shelf = listShelf();
  const [staticCat, idbCat] = await Promise.all([
    loadLocalCatalog(),
    listCatalog(),
  ]);
  const base = dedupeBySha256(
    mergeShelfAndRemote(mergeShelfAndRemote(shelf, staticCat), idbCat),
  );
  h.setEntries(base);
  try {
    const author = h.authorInput.trim();
    const knownHashes = new Set(base.map((e) => e.hash.toLowerCase()));
    for (const l of h.likes) knownHashes.add(l.hash.toLowerCase());
    for (const f of h.fronts) knownHashes.add(f.hash.toLowerCase());

    const { cold, cutoff, maxItems, maxPages, stopAfterKnown, pageGapMs } =
      computeSyncLimits(lastSyncMs || null);
    void cold;

    if (/^0x[a-fA-F0-9]{40}$/.test(author)) {
      const remote = await listArchiveFromAuthor(author as `0x${string}`, {
        maxItems,
        maxPages,
        knownHashes,
        stopOlderThanUnix: cutoff,
        stopAfterKnown,
        pageGapMs,
      });
      await upsertCatalog(remote);
      h.setEntries(dedupeBySha256(mergeShelfAndRemote(base, remote)));
      const bundle = await listSinkBundle({
        onlyArchiveKind: false,
        maxItems,
        maxPages,
        knownHashes,
        stopOlderThanUnix: cutoff,
        stopAfterKnown,
        pageGapMs,
      });
      h.setLikes((prev: LikeEntry[]) =>
        dedupeLikes([...prev, ...bundle.likes]),
      );
      h.setFronts((prev: FrontBidEntry[]) =>
        dedupeFrontBids([...prev, ...bundle.fronts]),
      );
      void upsertCachedLikes(bundle.likes);
    } else {
      const bundle = await listSinkBundle({
        onlyArchiveKind: h.archiveOnly,
        maxItems,
        maxPages,
        knownHashes,
        stopOlderThanUnix: cutoff,
        stopAfterKnown,
        pageGapMs,
      });
      await upsertCatalog(bundle.entries);
      h.setEntries(dedupeBySha256(mergeShelfAndRemote(base, bundle.entries)));
      h.setLikes((prev: LikeEntry[]) =>
        dedupeLikes([...prev, ...bundle.likes]),
      );
      h.setFronts((prev: FrontBidEntry[]) =>
        dedupeFrontBids([...prev, ...bundle.fronts]),
      );
      void upsertCachedLikes(bundle.likes);
    }
    try {
      localStorage.setItem("hearts-archive-last-sync", String(Date.now()));
    } catch {
      /* */
    }
    h.setBrowseError(null);
    if (mode === "manual") {
      h.setCiteMsg("Synced");
    }
  } catch (e) {
    const isOffline =
      typeof navigator !== "undefined" && navigator.onLine === false;
    const raw = e instanceof Error ? e.message : String(e);
    const aborted =
      (e instanceof Error && e.name === "AbortError") ||
      /aborted|AbortError/i.test(raw);
    const detail = isOffline
      ? "You’re offline"
      : aborted
        ? "Pulse explorer timed out (retried) — try Sync again"
        : raw || "Sync failed";
    if (!base.length) {
      h.setBrowseError(
        mode === "manual"
          ? aborted
            ? "Couldn’t reach Pulse explorer after retries — try Sync again in a bit."
            : `${detail} — nothing on this device yet. Write locally or Sync when Scan is up.`
          : null,
      );
    } else {
      h.setBrowseError(
        `${detail} — still showing your local library (${base.length}).`,
      );
    }
    h.setEntries(base);
  } finally {
    h.setBrowsing(false);
    void h.refreshRecentLocal();
  }
}

export async function openShare(h: LoadHost, manifestHash: Hash) {
  h.setHashInput(manifestHash);
  h.setTab("library");
  let ok = await h.loadRef.current(manifestHash);
  if (ok) return;
  await h.refreshLibraryRef.current?.({ mode: "manual" });
  ok = await h.loadRef.current(manifestHash);
  if (!ok) {
    h.setReadError(
      (prev: string | null) =>
        prev ||
        "Couldn’t open this link — Sync again when the explorer is up, or check the hash.",
    );
  }
}
