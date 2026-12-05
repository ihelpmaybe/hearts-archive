/** loadDocument — apply/sync peels re-exported. */
import type { Hash } from "viem";
import { getCachedDoc, putCachedDoc } from "./cache";
import { offlineOpenHint } from "./offlineOpen";
import { readDocument } from "./protocol";
import type { LoadHost } from "./archiveLoadHost";
import { applyLoaded } from "./archiveApplyLoaded";

export type { LoadHost } from "./archiveLoadHost";
export type { ApplyLoadedOpts } from "./archiveApplyLoaded";
export { applyLoaded } from "./archiveApplyLoaded";
export {
  loadLocalLibrary,
  openShare,
  refreshLibrary,
} from "./archiveSync";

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
