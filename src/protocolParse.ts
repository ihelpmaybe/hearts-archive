import type { Hex } from "viem";
import { hexToUtf8 } from "./protocolCodec";
import type { ManifestPayload } from "./protocolDocTypes";

export function tryParseManifest(input: Hex | string): ManifestPayload | null {
  try {
    if (!input || input === "0x") return null;
    const obj = JSON.parse(hexToUtf8(input)) as ManifestPayload;
    if (
      !obj?.mimeType ||
      !Array.isArray(obj.chunkHashes) ||
      obj.chunkHashes.length === 0
    ) {
      return null;
    }
    if (
      obj.chunkHashes.some(
        (h) => typeof h !== "string" || !/^0x[a-fA-F0-9]{64}$/i.test(h),
      )
    ) {
      return null;
    }
    return obj;
  } catch {
    return null;
  }
}
