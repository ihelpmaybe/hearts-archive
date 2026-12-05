import type { Hash, Hex, PublicClient, WalletClient } from "viem";
import {
  APP_NAME,
  APP_VERSION,
  ARCHIVE_SINK,
  MIN_LIKE_WEI,
} from "./protocolConsts";
import { hexToUtf8, utf8ToHex } from "./protocolCodec";

/** On-chain “like” / sign-off — JSON + ≥1 PLS to …feed. */
export type LikePayload = {
  kind: "pulse-archive-like";
  manifest: Hash;
  app?: string;
  appVersion?: string;
};

export function tryParseLike(input: Hex | string): LikePayload | null {
  try {
    if (!input || input === "0x") return null;
    const obj = JSON.parse(hexToUtf8(input)) as Partial<LikePayload>;
    if (obj?.kind !== "pulse-archive-like") return null;
    if (
      typeof obj.manifest !== "string" ||
      !/^0x[a-fA-F0-9]{64}$/i.test(obj.manifest)
    ) {
      return null;
    }
    return {
      kind: "pulse-archive-like",
      manifest: obj.manifest.toLowerCase() as Hash,
      app: obj.app,
      appVersion: obj.appVersion,
    };
  } catch {
    return null;
  }
}

export async function sendLike(opts: {
  walletClient: WalletClient;
  publicClient: PublicClient;
  account: `0x${string}`;
  manifestHash: Hash;
  /** Native PLS burned to …feed. Default / floor = 1 PLS. Extra does not add likes. */
  valueWei?: bigint;
}): Promise<Hash> {
  const { walletClient, publicClient, account, manifestHash } = opts;
  const valueWei = opts.valueWei ?? MIN_LIKE_WEI;
  if (valueWei < MIN_LIKE_WEI) {
    throw new Error("Like needs at least 1 PLS burned to …feed");
  }
  const payload: LikePayload = {
    kind: "pulse-archive-like",
    app: APP_NAME,
    appVersion: APP_VERSION,
    manifest: manifestHash.toLowerCase() as Hash,
  };
  const data = utf8ToHex(JSON.stringify(payload));
  const hash = await walletClient.sendTransaction({
    account,
    chain: walletClient.chain,
    to: ARCHIVE_SINK,
    value: valueWei,
    data,
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") {
    throw new Error("Like transaction reverted");
  }
  return hash;
}

/** Pay PLS (tx value) to …feed to claim front-page placement for a story. */
export type FrontBidPayload = {
  kind: "pulse-archive-front";
  manifest: Hash;
  /** Printed edition day YYYY-MM-DD. Omit = legacy (bid calendar day + 1). */
  forDay?: string;
  app?: string;
  appVersion?: string;
};

function isDayKey(s: unknown): s is string {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function tryParseFrontBid(input: Hex | string): FrontBidPayload | null {
  try {
    if (!input || input === "0x") return null;
    const obj = JSON.parse(hexToUtf8(input)) as Partial<FrontBidPayload>;
    if (obj?.kind !== "pulse-archive-front") return null;
    if (
      typeof obj.manifest !== "string" ||
      !/^0x[a-fA-F0-9]{64}$/i.test(obj.manifest)
    ) {
      return null;
    }
    return {
      kind: "pulse-archive-front",
      manifest: obj.manifest.toLowerCase() as Hash,
      ...(isDayKey(obj.forDay) ? { forDay: obj.forDay } : {}),
      app: obj.app,
      appVersion: obj.appVersion,
    };
  } catch {
    return null;
  }
}

export async function sendFrontBid(opts: {
  walletClient: WalletClient;
  publicClient: PublicClient;
  account: `0x${string}`;
  manifestHash: Hash;
  /** Native PLS attached to the bid — highest wins the front page. */
  valueWei: bigint;
  /** Printed edition day to claim (up to OPEN horizon). */
  forDay?: string;
}): Promise<Hash> {
  const { walletClient, publicClient, account, manifestHash, valueWei } = opts;
  if (valueWei <= 0n) throw new Error("Front-page bid needs PLS");
  if (opts.forDay && !isDayKey(opts.forDay)) {
    throw new Error("Front-page bid forDay must be YYYY-MM-DD");
  }
  const payload: FrontBidPayload = {
    kind: "pulse-archive-front",
    app: APP_NAME,
    appVersion: APP_VERSION,
    manifest: manifestHash.toLowerCase() as Hash,
    ...(opts.forDay ? { forDay: opts.forDay } : {}),
  };
  const data = utf8ToHex(JSON.stringify(payload));
  const hash = await walletClient.sendTransaction({
    account,
    chain: walletClient.chain,
    to: ARCHIVE_SINK,
    value: valueWei,
    data,
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") {
    throw new Error("Front-page bid reverted");
  }
  return hash;
}
