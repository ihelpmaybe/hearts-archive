/**
 * Heart’s Archive protocol (PulseChain 369) — wire kind remains pulse-archive
 * Read-compatible with Raven-style manifests; write enriched archive manifests to …feed.
 *
 * Peels: protocolConsts · protocolCodec · protocolEngagement · protocolDocTypes ·
 * protocolParse · protocolShare · protocolPublish
 */
import { MAX_PUBLISH_BYTES } from "./protocolConsts";
import {
  gzipCompress,
  sha256Hex,
  splitBytes,
} from "./protocolCodec";
import type { DocType, PreparedPublish } from "./protocolDocTypes";

export {
  APP_NAME,
  APP_VERSION,
  ARCHIVE_SINK,
  CHUNK_BYTES,
  DESK_GAS_PRICE_WEI,
  MAX_PUBLISH_BYTES,
  MIN_LIKE_WEI,
  PULSE_CHAIN_ID,
  SCAN_ADDRESS,
  SCAN_TX,
} from "./protocolConsts";

export {
  base64ToBytes,
  bytesToBase64,
  bytesToHex,
  decodeChunkPayload,
  decodeChunkTxInput,
  estimateChunks,
  gzipCompress,
  gzipDecompress,
  hexToBytes,
  hexToUtf8,
  sha256Hex,
  splitBytes,
  utf8ToHex,
  type ChunkPayload,
} from "./protocolCodec";

export {
  sendFrontBid,
  sendLike,
  tryParseFrontBid,
  tryParseLike,
  type FrontBidPayload,
  type LikePayload,
} from "./protocolEngagement";

export type {
  ChunkProgress,
  DocMeta,
  DocType,
  ManifestPayload,
  PreparedPublish,
  PublishMetaInput,
} from "./protocolDocTypes";

export { tryParseManifest } from "./protocolParse";

export {
  clearDocRoute,
  parseRouteHash,
  sharePath,
  shareUrl,
} from "./protocolShare";

export {
  estimatePublishCostLocal,
  formatCitation,
  makeObjectUrl,
  publishPrepared,
  readDocument,
} from "./protocolPublish";

/** Mimes that are already packed — gzip usually wastes work. */
export function shouldSkipGzip(mime: string): boolean {
  const m = mime.toLowerCase();
  return (
    m.startsWith("image/") ||
    m.startsWith("video/") ||
    m.startsWith("audio/") ||
    m.includes("zip") ||
    m.includes("gzip") ||
    m.includes("pdf") ||
    m.includes("ogg") ||
    m.includes("wasm")
  );
}

export function docTypeFromMime(mime: string): DocType {
  if (mime.includes("pdf")) return "pdf";
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("audio/")) return "audio";
  if (mime.includes("json")) return "json";
  if (mime.includes("html")) return "html";
  if (mime.startsWith("text/")) return "text";
  return "other";
}

export function parseTags(raw: string): string[] {
  return raw
    .split(/[,#]+/)
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 12);
}

/** Heart's Archive writes are text-only (UTF-8). */
export function isTextMime(mime: string): boolean {
  const m = (mime || "").toLowerCase();
  return (
    m.startsWith("text/") ||
    m.includes("json") ||
    m.includes("xml") ||
    m.includes("markdown") ||
    m === "application/x-www-form-urlencoded"
  );
}

export async function preparePublishPayload(
  file: File,
): Promise<PreparedPublish> {
  const rawMime = file.type || "text/plain;charset=utf-8";
  if (!isTextMime(rawMime) && rawMime !== "application/octet-stream") {
    throw new Error("Text only — images, PDF, audio, and video are out.");
  }
  const mimeType = isTextMime(rawMime)
    ? rawMime.includes("json")
      ? rawMime
      : "text/plain;charset=utf-8"
    : "text/plain;charset=utf-8";
  const original = new Uint8Array(await file.arrayBuffer());
  if (original.length > MAX_PUBLISH_BYTES) {
    throw new Error(
      `Too large (${(original.length / 1024).toFixed(0)} KB). Cap is ${MAX_PUBLISH_BYTES / 1024} KB.`,
    );
  }
  const sha256 = await sha256Hex(original);
  let stored: Uint8Array = original;
  let encoding: "gzip" | "raw" = "raw";
  if (!shouldSkipGzip(mimeType)) {
    try {
      const gz = await gzipCompress(original);
      if (gz.length < original.length * 0.98) {
        stored = new Uint8Array(gz);
        encoding = "gzip";
      }
    } catch {
      // keep raw
    }
  }
  const savedPct =
    original.length === 0
      ? 0
      : Math.max(0, Math.round((1 - stored.length / original.length) * 100));
  return {
    mimeType,
    type: docTypeFromMime(mimeType),
    originalBytes: original.length,
    storedBytes: stored.length,
    encoding,
    sha256,
    parts: splitBytes(stored),
    savedPct,
  };
}
