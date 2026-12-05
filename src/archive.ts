/** Sink / author archive listing — engagement peels re-exported. */
import type { Hash, Hex } from "viem";
import {
  ARCHIVE_SINK,
  tryParseManifest,
  type ManifestPayload,
} from "./protocol";
import {
  fetchAddressTxsPaged,
  fromHash,
  type V2Tx,
} from "./archiveExplorer";
import type { ArchiveEntry, FrontBidEntry, LikeEntry } from "./archiveTypes";
import {
  collectFrontBids,
  collectLikes,
} from "./archiveEngagement";

export type { ArchiveEntry, FrontBidEntry, LikeEntry } from "./archiveTypes";
export { frontBidPrintedDay } from "./archiveFrontDay";
export { fetchAddressTxsPaged } from "./archiveExplorer";
export {
  collectLikes,
  dedupeLikes,
  countLikesByManifest,
  hasLiked,
  collectFrontBids,
  dedupeFrontBids,
  winningFrontBid,
  bidForManifest,
} from "./archiveEngagement";

function entryFromManifest(tx: V2Tx, manifest: ManifestPayload): ArchiveEntry {
  const ts = tx.timestamp ? Date.parse(tx.timestamp) / 1000 : 0;
  return {
    hash: tx.hash.toLowerCase() as Hash,
    from: fromHash(tx),
    timeStamp: Number.isFinite(ts) ? ts : 0,
    title: manifest.title?.trim() || "(untitled)",
    mimeType: manifest.mimeType,
    type: manifest.type,
    tags: manifest.tags ?? [],
    note: manifest.note,
    summary: manifest.summary,
    sha256: manifest.sha256,
    encoding: manifest.encoding,
    replaces: manifest.replaces,
    chunkCount: manifest.chunkHashes.length,
    kind: manifest.kind,
    cw: manifest.cw,
  };
}

function collectManifests(
  rows: V2Tx[],
  opts?: { onlyFrom?: string; onlyArchiveKind?: boolean },
): ArchiveEntry[] {
  const out: ArchiveEntry[] = [];
  for (const tx of rows) {
    if (tx.result === "error" || tx.status === "error") continue;
    if (!tx.raw_input || tx.raw_input === "0x") continue;
    if (opts?.onlyFrom && fromHash(tx) !== opts.onlyFrom.toLowerCase()) continue;
    const manifest = tryParseManifest(tx.raw_input as Hex);
    if (!manifest) continue;
    if (opts?.onlyArchiveKind && manifest.kind !== "pulse-archive") continue;
    out.push(entryFromManifest(tx, manifest));
  }
  return out;
}

/** Prefer newest per sha256 when present. */
export function dedupeBySha256(entries: ArchiveEntry[]): ArchiveEntry[] {
  const seen = new Set<string>();
  const out: ArchiveEntry[] = [];
  const sorted = [...entries].sort((a, b) => b.timeStamp - a.timeStamp);
  for (const e of sorted) {
    const key = e.sha256 ? `sha:${e.sha256}` : `hash:${e.hash}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}

export async function listSinkBundle(opts?: {
  maxItems?: number;
  maxPages?: number;
  onlyArchiveKind?: boolean;
  knownHashes?: Set<string>;
  /** Default 5 — stop paging once we hit a streak of txs already cached. */
  stopAfterKnown?: number;
  /** Newest-first: stop when txs are older than this unix time. */
  stopOlderThanUnix?: number;
  pageGapMs?: number;
}): Promise<{
  entries: ArchiveEntry[];
  likes: LikeEntry[];
  fronts: FrontBidEntry[];
}> {
  const maxItems = opts?.maxItems ?? 150;
  const rows = await fetchAddressTxsPaged(ARCHIVE_SINK, {
    pageSize: 50,
    maxItems,
    maxPages: opts?.maxPages ?? (maxItems > 150 ? 16 : 6),
    knownHashes: opts?.knownHashes,
    stopAfterKnown: opts?.stopAfterKnown ?? (opts?.knownHashes ? 5 : 0),
    stopOlderThanUnix: opts?.stopOlderThanUnix,
    pageGapMs: opts?.pageGapMs,
  });
  return {
    entries: collectManifests(rows, {
      onlyArchiveKind: opts?.onlyArchiveKind,
    }),
    likes: collectLikes(rows),
    fronts: collectFrontBids(rows),
  };
}

export async function listArchiveFromSink(opts?: {
  maxItems?: number;
  onlyArchiveKind?: boolean;
}): Promise<ArchiveEntry[]> {
  const { entries } = await listSinkBundle(opts);
  return entries;
}

export async function listArchiveFromAuthor(
  author: `0x${string}`,
  opts?: {
    maxItems?: number;
    maxPages?: number;
    knownHashes?: Set<string>;
    stopOlderThanUnix?: number;
    stopAfterKnown?: number;
    pageGapMs?: number;
  },
): Promise<ArchiveEntry[]> {
  const maxItems = opts?.maxItems ?? 150;
  const rows = await fetchAddressTxsPaged(author, {
    pageSize: 50,
    maxItems,
    maxPages: opts?.maxPages ?? (maxItems > 150 ? 16 : 6),
    stopOlderThanUnix: opts?.stopOlderThanUnix,
    knownHashes: opts?.knownHashes,
    stopAfterKnown:
      opts?.stopAfterKnown ?? (opts?.knownHashes ? 8 : 0),
    pageGapMs: opts?.pageGapMs,
  });
  return collectManifests(rows, { onlyFrom: author });
}
