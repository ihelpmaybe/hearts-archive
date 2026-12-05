/** UTC day keys + sync lookback — peeled from editions.ts */

/**
 * Max days ahead you may schedule A1 / open publish (UTC).
 * Tx lands at **today’s** tip; too far ahead and Sync can’t see it when the paper day arrives.
 */
export const OPEN_HORIZON_DAYS = 30;

/**
 * Max days Sync will walk back (UTC).
 * Must be ≥ schedule horizon: post today for +30d, user returns day 59 → still inside 60d.
 * Daily users barely pay — known-tx streak stops at the tip.
 */
export const SYNC_LOOKBACK_DAYS = OPEN_HORIZON_DAYS * 2;

/**
 * How far back Sync should walk (unix sec).
 * Gone 29 days → ~29 days. Cold / ancient → SYNC_LOOKBACK_DAYS max.
 * Overlaps last Sync by 2 minutes so we don’t miss a race.
 */
export function syncLookbackCutoffUnix(opts?: {
  lastSyncMs?: number | null;
  nowSec?: number;
  lookbackDays?: number;
}): number {
  const lookbackDays = opts?.lookbackDays ?? SYNC_LOOKBACK_DAYS;
  const now = opts?.nowSec ?? Math.floor(Date.now() / 1000);
  const earliest = now - lookbackDays * 86400;
  const last = opts?.lastSyncMs;
  if (!last || last <= 0) return earliest;
  const since = Math.floor(last / 1000) - 120;
  return Math.max(earliest, since);
}

/** UTC calendar day key YYYY-MM-DD */
export function utcDayKey(unixSec: number): string {
  if (!unixSec || unixSec <= 0) return "";
  const d = new Date(unixSec * 1000);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function utcDayEndSec(dayKey: string): number {
  // Exclusive end = start of next UTC day
  const [y, m, d] = dayKey.split("-").map(Number);
  return Math.floor(Date.UTC(y!, m! - 1, d! + 1) / 1000);
}

export function utcDayStartSec(dayKey: string): number {
  const [y, m, d] = dayKey.split("-").map(Number);
  return Math.floor(Date.UTC(y!, m! - 1, d!) / 1000);
}

export function utcTodayKey(): string {
  return utcDayKey(Math.floor(Date.now() / 1000));
}

/** Shift a YYYY-MM-DD key by whole UTC days. */
export function shiftUtcDay(dayKey: string, deltaDays: number): string {
  const [y, m, d] = dayKey.split("-").map(Number);
  const t = Date.UTC(y!, m! - 1, d! + deltaDays);
  return utcDayKey(Math.floor(t / 1000));
}
