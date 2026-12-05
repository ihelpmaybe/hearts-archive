/** Printed edition day for a front bid — peeled from archive.ts */
import type { FrontBidEntry } from "./archiveTypes";

/** Which masthead day this bid claims. */
export function frontBidPrintedDay(b: FrontBidEntry): string {
  if (b.forDay && /^\d{4}-\d{2}-\d{2}$/.test(b.forDay)) return b.forDay;
  if (!b.timeStamp || b.timeStamp <= 0) return "";
  const d = new Date(b.timeStamp * 1000);
  if (Number.isNaN(d.getTime())) return "";
  // Legacy: bid on calendar day D → paper D+1
  const t = Date.UTC(
    d.getUTCFullYear(),
    d.getUTCMonth(),
    d.getUTCDate() + 1,
  );
  const n = new Date(t);
  return `${n.getUTCFullYear()}-${String(n.getUTCMonth() + 1).padStart(2, "0")}-${String(n.getUTCDate()).padStart(2, "0")}`;
}
