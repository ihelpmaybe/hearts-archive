/** Front bid stats / PLS format — peeled from frontPage.ts */
import type { FrontBidEntry } from "./archive";
import type { FrontBidStats } from "./frontPageTypes";

export function formatPls(wei: bigint): string {
  const whole = wei / 10n ** 18n;
  const frac = wei % 10n ** 18n;
  if (frac === 0n) return whole.toString();
  const s = frac.toString().padStart(18, "0").replace(/0+$/, "");
  return `${whole}.${s.slice(0, 4)}`;
}

/** Current A1 + average front-page bid (best bid per story). */
export function frontBidStats(bids: FrontBidEntry[]): FrontBidStats {
  const ranked = [...bids].sort((a, b) => {
    if (b.valueWei !== a.valueWei) return b.valueWei > a.valueWei ? 1 : -1;
    return b.timeStamp - a.timeStamp;
  });
  const best = new Map<string, FrontBidEntry>();
  for (const b of ranked) {
    const key = b.manifest.toLowerCase();
    if (!best.has(key)) best.set(key, b);
  }
  const values = [...best.values()].map((b) => b.valueWei);
  const count = values.length;
  if (!count) {
    return { currentWei: null, takeWei: 1n, avgWei: null, count: 0 };
  }
  const currentWei = values.reduce((a, b) => (b > a ? b : a), 0n);
  const sum = values.reduce((a, b) => a + b, 0n);
  const avgWei = sum / BigInt(count);
  return {
    currentWei,
    takeWei: currentWei + 1n,
    avgWei,
    count,
  };
}

export function formatFrontPriceHint(
  stats: FrontBidStats,
  forDayLabel = "Open",
): string {
  if (stats.count === 0 || stats.currentWei == null || stats.avgWei == null) {
    return `${forDayLabel} A1–A3 open — bid PLS to own the lead (not gas). Rebid until that day’s UTC midnight. Like ≠ tip ≠ bid.`;
  }
  return `${forDayLabel} A1 ${formatPls(stats.currentWei)} PLS · need >${formatPls(stats.takeWei - 1n)} to take lead · avg ${formatPls(stats.avgWei)} (${stats.count}) · top 3 = A1–A3 · next B1+ · PLS only`;
}
