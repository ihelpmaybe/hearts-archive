/** Manifest JSON builder + local gas estimate — peeled from protocolPublish. */
import { type Hash, formatEther } from "viem";
import {
  APP_NAME,
  APP_VERSION,
  DESK_GAS_PRICE_WEI,
} from "./protocolConsts";
import { utf8ToHex } from "./protocolCodec";
import type {
  ManifestPayload,
  PreparedPublish,
  PublishMetaInput,
} from "./protocolDocTypes";

export type { PublishMetaInput } from "./protocolDocTypes";

export function buildManifest(opts: {
  prepared: PreparedPublish;
  meta: PublishMetaInput;
  chunkHashes: Hash[];
}): ManifestPayload {
  const { prepared, meta, chunkHashes } = opts;
  const replaces = meta.replaces?.trim();
  return {
    kind: "pulse-archive",
    app: APP_NAME,
    appVersion: APP_VERSION,
    mimeType: prepared.mimeType,
    type: meta.type || prepared.type,
    encoding: prepared.encoding,
    sha256: prepared.sha256,
    originalBytes: prepared.originalBytes,
    storedBytes: prepared.storedBytes,
    chunkHashes,
    ...(meta.title?.trim() ? { title: meta.title.trim().slice(0, 72) } : {}),
    ...(meta.tags && meta.tags.length ? { tags: meta.tags } : {}),
    ...(meta.note?.trim() ? { note: meta.note.trim().slice(0, 280) } : {}),
    ...(meta.summary?.trim()
      ? { summary: meta.summary.trim().slice(0, 80) }
      : {}),
    ...(meta.lang?.trim() ? { lang: meta.lang.trim().slice(0, 16) } : {}),
    ...(meta.license?.trim()
      ? { license: meta.license.trim().slice(0, 64) }
      : {}),
    ...(replaces && /^0x[a-fA-F0-9]{64}$/i.test(replaces)
      ? { replaces: replaces.toLowerCase() as Hash }
      : {}),
    ...(meta.cw ? { cw: true } : {}),
    ...(meta.telegram?.trim()
      ? {
          telegram: meta.telegram.trim().replace(/^@+/g, "").slice(0, 64),
        }
      : {}),
    ...(meta.twitter?.trim()
      ? {
          twitter: meta.twitter.trim().replace(/^@+/g, "").slice(0, 64),
        }
      : {}),
    ...(meta.tipPrefs?.trim()
      ? { tipPrefs: meta.tipPrefs.trim().slice(0, 120) }
      : {}),
    ...(meta.tipWallet?.trim() &&
    /^0x[a-fA-F0-9]{40}$/.test(meta.tipWallet.trim())
      ? { tipWallet: meta.tipWallet.trim().toLowerCase() }
      : {}),
  };
}

/**
 * Free gas hint — zero RPC.
 * Intrinsic calldata gas: 21_000 + 16 gas/byte (non-zero dominated for our payloads).
 * Desk gas price default is a fixed Pulse-cheap guess (override via gasPriceWei).
 */
export function estimatePublishCostLocal(opts: {
  prepared: PreparedPublish;
  meta: PublishMetaInput;
  gasPriceWei?: bigint;
}): { wei: bigint; pls: string; txs: number; free: true } {
  const { prepared, meta } = opts;
  let gasTotal = 0n;
  for (const part of prepared.parts) {
    gasTotal += BigInt(21_000 + part.length * 16);
  }
  const manifest = buildManifest({
    prepared,
    meta,
    chunkHashes: prepared.parts.map(
      () =>
        "0x0000000000000000000000000000000000000000000000000000000000000001" as Hash,
    ),
  });
  const manifestBytes = Math.ceil(
    (utf8ToHex(JSON.stringify(manifest)).length - 2) / 2,
  );
  gasTotal += BigInt(21_000 + manifestBytes * 16);
  const gasPrice = opts.gasPriceWei ?? DESK_GAS_PRICE_WEI;
  const txs = prepared.parts.length + 1;
  const wei = gasPrice * gasTotal;
  return { wei, pls: formatEther(wei), txs, free: true };
}
