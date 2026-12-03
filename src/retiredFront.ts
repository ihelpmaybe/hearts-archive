/** Retired lab demo A1 / synthetic hashes — purge leftover pins. */

import type { FrontBidEntry } from "./archive";

export const RETIRED_LAB_SERIES = new Set([
  "0xbd0ad0de73324bb9c0f6815921b0862dfce5a631d4f1318b7709ed2736bb7c1d",
  "0x3a7d71e392474a52d10077191a324d2c88bcefc399dfdf681fb73d92ecbe22da",
  "0x6c4264d478d900cf7ac4b30e48afb45ab7d511c50cd2427c2e3e9a476bf2f549",
]);

/** Old labSeed synthetic A1 tx hashes (eee… / fff…). */
export const RETIRED_FAKE_FRONT_TX = new Set([
  "0x" + "e".repeat(64),
  "0x" + "f".repeat(64),
]);

export function isRetiredFront(b: FrontBidEntry): boolean {
  const m = b.manifest.toLowerCase();
  const h = b.hash.toLowerCase();
  return RETIRED_LAB_SERIES.has(m) || RETIRED_FAKE_FRONT_TX.has(h);
}
