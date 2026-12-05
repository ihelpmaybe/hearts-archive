/** applyLoaded — peeled from archiveLoad. */
import type { Hash } from "viem";
import { dedupeBySha256, type ArchiveEntry } from "./archive";
import { isLocalPreviewDoc } from "./uiBits";
import {
  clearDocRoute,
  makeObjectUrl,
  sharePath,
  type DocType,
} from "./protocol";
import { listShelf, mergeShelfAndRemote, pinToShelf } from "./shelf";
import type { LoadHost } from "./archiveLoadHost";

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
