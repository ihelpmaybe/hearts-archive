/** Load / sync / open — peeled from App. */
import type { Hash } from "viem";
import { getCachedDoc, putCachedDoc } from "./cache";
import {
  dedupeBySha256,
  dedupeFrontBids,
  dedupeLikes,
  listArchiveFromAuthor,
  listSinkBundle,
  type ArchiveEntry,
  type FrontBidEntry,
  type LikeEntry,
} from "./archive";
import { listCatalog, upsertCatalog } from "./catalog";
import { loadLocalCatalog } from "./catalogLocal";
import { listCachedLikes, upsertCachedLikes } from "./likesCache";
import { computeSyncLimits } from "./syncLimits";
import { offlineOpenHint } from "./offlineOpen";
import { isLocalPreviewDoc } from "./uiBits";
import {
  clearDocRoute,
  makeObjectUrl,
  readDocument,
  sharePath,
  type DocType,
} from "./protocol";
import { listShelf, mergeShelfAndRemote, pinToShelf } from "./shelf";
import type { LoadedDoc } from "./loadedDoc";

export type ApplyLoadedOpts = {
  manifestHash: Hash;
  mimeType: string;
  title?: string;
  tags?: string[];
  note?: string;
  summary?: string;
  type?: DocType;
  sha256?: string;
  encoding?: string;
  replaces?: string;
  cw?: boolean;
  telegram?: string;
  twitter?: string;
  tipPrefs?: string;
  tipWallet?: string;
  bytes: Uint8Array;
  chunkCount: number;
  from?: string;
  postedAt?: number;
  source: string;
};

export type LoadHost = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  publicClient: any;
  archiveOnly: boolean;
  authorInput: string;
  likes: LikeEntry[];
  fronts: FrontBidEntry[];
  refreshRecentLocal: () => void | Promise<void>;
  openHashRef: { current: string | null };
  entriesRef: { current: ArchiveEntry[] };
  loadRef: {
    current: (h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>;
  };
  refreshLibraryRef: {
    current: ((opts?: { mode?: "manual" | "publish" }) => Promise<void>) | null;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setDoc: (v: LoadedDoc | null | ((prev: LoadedDoc | null) => LoadedDoc | null)) => void;
  setLoadSource: (s: string | null) => void;
  setHashInput: (s: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setEntries: (fn: any) => void;
  setTab: (t: "library" | "post") => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setReadError: (v: any) => void;
  setCiteMsg: (s: string | null) => void;
  setLikeOk: (s: string | null) => void;
  setTipOk: (s: string | null) => void;
  setTipError: (s: string | null) => void;
  setReading: (v: boolean) => void;
  setBrowsing: (v: boolean) => void;
  setBrowseError: (s: string | null) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setLikes: (fn: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFronts: (fn: any) => void;
};

export function applyLoaded(h: LoadHost, opts: ApplyLoadedOpts) {
  if (isLocalPreviewDoc(opts.from)) {
    h.setDoc(null);
    clearDocRoute();
    return;
  }
  const { manifestHash, mimeType, bytes, chunkCount, from, postedAt, source } =
    opts;
  pinToShelf({
    hash: manifestHash,
    from: from || "",
    timeStamp: postedAt || Math.floor(Date.now() / 1000),
    title: opts.title?.trim() || "(untitled)",
    mimeType,
    type: opts.type,
    tags: opts.tags ?? [],
    note: opts.note,
    summary: opts.summary,
    sha256: opts.sha256,
    encoding: opts.encoding,
    replaces: opts.replaces,
    chunkCount,
    kind: "pulse-archive",
    cw: opts.cw,
  });
  h.setDoc((prev) => {
    if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl);
    return {
      mimeType,
      title: opts.title,
      tags: opts.tags,
      note: opts.note,
      summary: opts.summary,
      type: opts.type,
      sha256: opts.sha256,
      encoding: opts.encoding,
      replaces: opts.replaces,
      cw: opts.cw,
      telegram: opts.telegram,
      twitter: opts.twitter,
      tipPrefs: opts.tipPrefs,
      tipWallet: opts.tipWallet,
      objectUrl: makeObjectUrl(bytes, mimeType),
      size: bytes.length,
      chunkCount,
      manifestHash,
      from,
      postedAt,
    };
  });
  h.setLoadSource(source);
  const path = sharePath(manifestHash);
  if (window.location.hash !== path) {
    window.history.pushState(null, "", path);
  }
  h.setHashInput(manifestHash);
  h.setEntries((prev: ArchiveEntry[]) => {
    if (prev.some((e) => e.hash === manifestHash)) return prev;
    return dedupeBySha256(mergeShelfAndRemote(listShelf(), prev));
  });
  void h.refreshRecentLocal();
}

export async function loadDocument(
  h: LoadHost,
  manifestHash: Hash,
  opts?: { goRead?: boolean },
): Promise<boolean> {
  const key = manifestHash.toLowerCase();
  if (h.openHashRef.current === key && opts?.goRead !== false) {
    return true;
  }
  h.openHashRef.current = key;
  if (opts?.goRead !== false) h.setTab("library");
  h.setReadError(null);
  h.setCiteMsg(null);
  h.setLikeOk(null);
  h.setTipOk(null);
  h.setTipError(null);
  const cached = await getCachedDoc(manifestHash);
  try {
    if (cached) {
      applyLoaded(h, {
        manifestHash,
        mimeType: cached.mimeType,
        title: cached.title,
        tags: cached.tags,
        note: cached.note,
        summary: cached.summary,
        type: cached.type,
        sha256: cached.sha256,
        encoding: cached.encoding,
        replaces: cached.replaces,
        cw: cached.cw,
        telegram: cached.telegram,
        twitter: cached.twitter,
        tipPrefs: cached.tipPrefs,
        tipWallet: cached.tipWallet,
        bytes: new Uint8Array(cached.bytes),
        chunkCount: cached.chunkCount,
        from: cached.from,
        postedAt: cached.postedAt,
        source: "Local copy",
      });
      return true;
    }

    h.setReading(true);
    h.setLoadSource(null);

    if (!h.publicClient) {
      h.setReadError(
        offlineOpenHint({
          hasCache: false,
          online: typeof navigator === "undefined" ? true : navigator.onLine,
          rpcReady: false,
        }) || "RPC not ready — Sync once while online, then re-open.",
      );
      return false;
    }

    const { meta, bytes, from: txFrom } = await readDocument(
      h.publicClient,
      manifestHash,
    );
    const known = h.entriesRef.current.find(
      (e) => e.hash.toLowerCase() === key,
    );
    const from = (txFrom || known?.from || "").toLowerCase();
    const postedAt = known?.timeStamp || 0;
    await putCachedDoc({
      hash: manifestHash,
      mimeType: meta.mimeType,
      title: meta.title,
      tags: meta.tags,
      note: meta.note,
      summary: meta.summary,
      type: meta.type,
      sha256: meta.sha256,
      encoding: meta.encoding,
      replaces: meta.replaces,
      cw: meta.cw,
      telegram: meta.telegram,
      twitter: meta.twitter,
      tipPrefs: meta.tipPrefs,
      tipWallet: meta.tipWallet,
      from,
      postedAt: postedAt || undefined,
      chunkCount: meta.chunkHashes.length,
      bytes: bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
      ) as ArrayBuffer,
      savedAt: Date.now(),
    });
    applyLoaded(h, {
      manifestHash,
      mimeType: meta.mimeType,
      title: meta.title,
      tags: meta.tags,
      note: meta.note,
      summary: meta.summary,
      type: meta.type,
      sha256: meta.sha256,
      encoding: meta.encoding,
      replaces: meta.replaces,
      cw: meta.cw,
      telegram: meta.telegram,
      twitter: meta.twitter,
      tipPrefs: meta.tipPrefs,
      tipWallet: meta.tipWallet,
      bytes,
      chunkCount: meta.chunkHashes.length,
      from,
      postedAt: postedAt || undefined,
      source: "Fetched from Pulse · saved locally",
    });
    return true;
  } catch (e) {
    const online = typeof navigator === "undefined" ? true : navigator.onLine;
    const offlineMsg = offlineOpenHint({
      hasCache: false,
      online,
      rpcReady: true,
    });
    const msg = e instanceof Error ? e.message : String(e);
    h.setReadError(!online && offlineMsg ? offlineMsg : msg);
    h.setDoc(null);
    h.openHashRef.current = null;
    return false;
  } finally {
    h.setReading(false);
  }
}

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
