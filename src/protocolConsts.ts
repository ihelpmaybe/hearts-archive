import type { Hash } from "viem";

export const APP_NAME = "pulse-archive";
export const APP_VERSION = "0.8.1";
export const CHUNK_BYTES = 20 * 1024;
export const PULSE_CHAIN_ID = 369;
/** Hard cap on original file size before publish (gas / orphan risk). */
export const MAX_PUBLISH_BYTES = 150 * 1024;

/** Shared library inbox — manifests land here for browsing. */
export const ARCHIVE_SINK =
  "0x000000000000000000000000000000000000feed" as const;

export const SCAN_TX = (hash: Hash) =>
  `https://scan.pulsechain.com/tx/${hash}`;
export const SCAN_ADDRESS = (addr: string) =>
  `https://scan.pulsechain.com/address/${addr}`;

/** Minimum PLS burned to …feed for a valid like (extra PLS ≠ extra likes). */
export const MIN_LIKE_WEI = 10n ** 18n; // 1 PLS

/** Desk gas hint for local publish cost estimates. */
export const DESK_GAS_PRICE_WEI = 500_000_000n; // 0.5 gwei
