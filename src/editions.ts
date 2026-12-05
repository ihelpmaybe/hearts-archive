/** Edition day / bid scoping — UTC peels re-exported. */
import {
  frontBidPrintedDay,
  type FrontBidEntry,
} from "./archive";
import { layoutPressPage, type PressLayout } from "./frontPage";
import type { SeriesCard } from "./series";
import {
  OPEN_HORIZON_DAYS,
  shiftUtcDay,
  utcDayEndSec,
  utcDayKey,
  utcDayStartSec,
  utcTodayKey,
} from "./editionsUtc";

export {
  OPEN_HORIZON_DAYS,
  SYNC_LOOKBACK_DAYS,
  syncLookbackCutoffUnix,
  utcDayKey,
  utcDayEndSec,
  utcDayStartSec,
  utcTodayKey,
  shiftUtcDay,
} from "./editionsUtc";

/**
 * Edition view:
 * - `"open"` = tomorrow’s paper (alias)
 * - future `YYYY-MM-DD` = that open paper (≤ today+OPEN_HORIZON_DAYS)
 * - today/past `YYYY-MM-DD` = that day’s closed final
 */
export type EditionView = "open" | string;

/** Calendar day shown in the dateline. */
export function editionCursor(edition: EditionView): string {
  if (edition === "open" || edition === "live") {
    return shiftUtcDay(utcTodayKey(), 1);
  }
  return edition;
}

export function isOpenEdition(edition: EditionView): boolean {
  if (edition === "open" || edition === "live") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(edition)) return false;
  return edition > utcTodayKey();
}

export function maxOpenEditionDay(todayKey = utcTodayKey()): string {
  return shiftUtcDay(todayKey, OPEN_HORIZON_DAYS);
}

/**
 * Schedulable open printed day: after today and within OPEN_HORIZON_DAYS.
 * (Display of older scheduled bids can still use isOpenEdition.)
 */
export function isOpenPrintedDay(
  dayKey: string,
  todayKey = utcTodayKey(),
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return false;
  if (dayKey <= todayKey) return false;
  return dayKey <= maxOpenEditionDay(todayKey);
}

/** Open days you can pick in the UI (tomorrow … horizon). */
export function listOpenEditionDays(
  horizon = OPEN_HORIZON_DAYS,
  todayKey = utcTodayKey(),
): string[] {
  const out: string[] = [];
  for (let i = 1; i <= horizon; i++) {
    out.push(shiftUtcDay(todayKey, i));
  }
  return out;
}

/**
 * Bids that claim printed day P and were placed before P starts
 * (paper freezes at prior UTC midnight).
 */
export function bidsForPrintedDay(
  bids: FrontBidEntry[],
  printedDayKey: string,
): FrontBidEntry[] {
  const start = utcDayStartSec(printedDayKey);
  return bids.filter((b) => {
    if (frontBidPrintedDay(b) !== printedDayKey) return false;
    return b.timeStamp > 0 && b.timeStamp < start;
  });
}

/** @deprecated alias — bids as of end of day (legacy helper). */
export function bidsAsOfDay(
  bids: FrontBidEntry[],
  dayKey: string,
): FrontBidEntry[] {
  const end = utcDayEndSec(dayKey);
  return bids.filter((b) => b.timeStamp > 0 && b.timeStamp < end);
}

/** Bids placed on that UTC calendar day only (legacy). */
export function bidsOnDay(
  bids: FrontBidEntry[],
  dayKey: string,
): FrontBidEntry[] {
  return bids.filter((b) => utcDayKey(b.timeStamp) === dayKey);
}

/**
 * Printed paper for calendar day D = bids that claim D
 * (legacy bids filed on D−1 count via printed-day derivation).
 */
export function printedBidsForDay(
  bids: FrontBidEntry[],
  printedDayKey: string,
): FrontBidEntry[] {
  return bidsForPrintedDay(bids, printedDayKey);
}

/**
 * Open paper for printed day P (default = tomorrow).
 * Any bid claiming P placed before P starts.
 */
export function openEditionBids(
  bids: FrontBidEntry[],
  printedDayKey = shiftUtcDay(utcTodayKey(), 1),
): FrontBidEntry[] {
  return bidsForPrintedDay(bids, printedDayKey);
}

/** Distinct UTC days that have at least one front bid, newest first. */
export function listEditionDays(bids: FrontBidEntry[], limit = 14): string[] {
  const printed = new Set<string>();
  for (const b of bids) {
    const p = frontBidPrintedDay(b);
    if (p) printed.add(p);
  }
  printed.add(utcTodayKey());
  printed.add(shiftUtcDay(utcTodayKey(), 1)); // always offer tomorrow
  return [...printed]
    .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
    .slice(0, limit);
}

export function formatEditionLabel(dayKey: string): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d!));
  return dt.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Stories that belong on this edition’s face — not the whole archive.
 * Open P = bids claiming P and/or stories filed on the day before P.
 * Final D = same freeze set.
 */
export function cardsForEdition(
  cards: SeriesCard[],
  bids: FrontBidEntry[],
  edition: EditionView,
): SeriesCard[] {
  const printed = editionCursor(edition);
  const dayBids = bidsForPrintedDay(bids, printed);
  const bidManifests = new Set(dayBids.map((b) => b.manifest.toLowerCase()));
  const fileDay = shiftUtcDay(printed, -1);
  return cards.filter((c) => {
    const h = c.entry.hash.toLowerCase();
    if (bidManifests.has(h)) return true;
    return utcDayKey(c.entry.timeStamp) === fileDay;
  });
}

/**
 * Open = future printed days (A1 still racing).
 * Dated ≤ today = closed final.
 */
export function layoutEdition(
  cards: SeriesCard[],
  bids: FrontBidEntry[],
  edition: EditionView,
): PressLayout {
  const printed = editionCursor(edition);
  const dayBids = bidsForPrintedDay(bids, printed);
  const scoped = cardsForEdition(cards, bids, edition);
  return layoutPressPage(scoped, dayBids, {
    requireBidForLead: isOpenEdition(edition),
  });
}
