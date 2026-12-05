import type { Hex } from "viem";
import { CHUNK_BYTES } from "./protocolConsts";

export function utf8ToHex(text: string): Hex {
  const bytes = new TextEncoder().encode(text);
  let out = "0x";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out as Hex;
}

export function hexToUtf8(data: Hex | string): string {
  const hex = data.startsWith("0x") ? data.slice(2) : data;
  if (hex.length % 2 !== 0) throw new Error("Odd-length hex calldata");
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return new TextDecoder().decode(bytes);
}

export function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

export function hexToBytes(hex: string): Uint8Array {
  const h = hex.startsWith("0x") ? hex.slice(2) : hex;
  if (h.length % 2 !== 0) throw new Error("Odd-length chunk hex");
  const out = new Uint8Array(h.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = Number.parseInt(h.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export type ChunkPayload = {
  /** Legacy Raven / early Archive — base64 body */
  chunkData?: string;
  /** Prefer — raw bytes as hex (no 0x) */
  chunkHex?: string;
  mimeType: string;
  parentHash?: number | string;
};

export function decodeChunkPayload(chunk: ChunkPayload): Uint8Array {
  if (chunk.chunkHex) return hexToBytes(chunk.chunkHex);
  if (chunk.chunkData) return base64ToBytes(chunk.chunkData);
  throw new Error("No chunkHex/chunkData");
}

/** Legacy JSON(+base64/hex) or raw binary calldata. */
export function decodeChunkTxInput(input: Hex | string): Uint8Array {
  const hex = input.startsWith("0x") ? input : `0x${input}`;
  try {
    const text = hexToUtf8(hex as Hex);
    const trimmed = text.trimStart();
    if (trimmed.startsWith("{")) {
      return decodeChunkPayload(JSON.parse(trimmed) as ChunkPayload);
    }
  } catch {
    /* raw */
  }
  return hexToBytes(hex);
}

export function splitBytes(bytes: Uint8Array): Uint8Array[] {
  const parts: Uint8Array[] = [];
  const n = Math.ceil(bytes.length / CHUNK_BYTES) || 1;
  for (let i = 0; i < n; i++) {
    const start = i * CHUNK_BYTES;
    parts.push(bytes.subarray(start, start + CHUNK_BYTES));
  }
  return parts;
}

export function estimateChunks(size: number): number {
  return Math.max(1, Math.ceil(size / CHUNK_BYTES));
}

function asBufferSource(bytes: Uint8Array): BufferSource {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy;
}

export async function sha256Hex(bytes: Uint8Array): Promise<string> {
  const dig = await crypto.subtle.digest("SHA-256", asBufferSource(bytes));
  return [...new Uint8Array(dig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function gzipCompress(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === "undefined") return bytes;
  const copy = new Uint8Array(bytes);
  const stream = new Blob([copy])
    .stream()
    .pipeThrough(new CompressionStream("gzip") as never);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function gzipDecompress(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Browser cannot gunzip (no DecompressionStream)");
  }
  const copy = new Uint8Array(bytes);
  const stream = new Blob([copy])
    .stream()
    .pipeThrough(new DecompressionStream("gzip") as never);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
