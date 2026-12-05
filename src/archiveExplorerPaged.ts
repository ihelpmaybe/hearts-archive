/** Blockscout paged tx walk — peeled from archiveExplorer. */
import type { Hex } from "viem";
import { tryParseFrontBid, tryParseLike, tryParseManifest } from "./protocol";
import {
  fetchAddressTxPage,
  type V2Tx,
} from "./archiveExplorerCore";

/** Page through Blockscout until maxItems or no next page. */
export async function fetchAddressTxsPaged(
  address: string,
  opts?: {
    pageSize?: number;
    maxItems?: number;
    maxPages?: number;
    /** Stop after this many consecutive txs already in local catalog (incremental Sync). */
    stopAfterKnown?: number;
    knownHashes?: Set<string>;
    /** Pause between pages — kinder to explorer. */
    pageGapMs?: number;
    /**
     * Stop once we hit a tx older than this unix time (newest-first stream).
     * Used for “since last Sync, capped at 30d” — not day-by-day calls.
     */
    stopOlderThanUnix?: number;
    /**
     * Drop empty / non-archive junk from the retained row set (still scanned
     * for known-hash early-stop). Default true for sink grief survival.
     */
    dropNoise?: boolean;
  },
): Promise<V2Tx[]> {
  const pageSize = opts?.pageSize ?? 50;
  const maxItems = opts?.maxItems ?? 150;
  const maxPages = opts?.maxPages ?? 6;
  const stopAfterKnown = opts?.stopAfterKnown ?? 0;
  const known = opts?.knownHashes;
  const pageGapMs = opts?.pageGapMs ?? 350;
  const stopOlderThanUnix = opts?.stopOlderThanUnix;
  const dropNoise = opts?.dropNoise !== false;
  const out: V2Tx[] = [];
  const seen = new Set<string>();
  let pageParams: Record<string, string | number | boolean | null | undefined> | null =
    null;
  let knownStreak = 0;
  let archiveHits = 0;

  function isArchiveSignal(tx: V2Tx): boolean {
    if (!tx.raw_input || tx.raw_input === "0x") return false;
    try {
      const raw = tx.raw_input as Hex;
      return !!(
        tryParseManifest(raw) ||
        tryParseLike(raw) ||
        tryParseFrontBid(raw)
      );
    } catch {
      return false;
    }
  }

  for (let page = 0; page < maxPages && out.length < maxItems; page++) {
    if (page > 0 && pageGapMs > 0) {
      await new Promise((r) => setTimeout(r, pageGapMs));
    }
    const { items, next } = await fetchAddressTxPage(address, {
      limit: pageSize,
      pageParams,
    });
    if (!items.length) break;
    for (const tx of items) {
      const h = (tx.hash || "").toLowerCase();
      if (!h || seen.has(h)) continue;
      seen.add(h);

      const ts = tx.timestamp ? Date.parse(tx.timestamp) / 1000 : 0;
      if (
        stopOlderThanUnix != null &&
        Number.isFinite(ts) &&
        ts > 0 &&
        ts < stopOlderThanUnix
      ) {
        return out;
      }

      const signal = isArchiveSignal(tx);
      if (signal) archiveHits += 1;
      if (!dropNoise || signal || (known != null && known.has(h))) {
        out.push(tx);
      }
      if (known && stopAfterKnown > 0) {
        if (known.has(h)) {
          knownStreak += 1;
          if (knownStreak >= stopAfterKnown) {
            return out;
          }
        } else {
          knownStreak = 0;
        }
      }
      if (out.length >= maxItems) break;
    }
    if (archiveHits >= Math.min(80, maxItems) && page >= 2) {
      break;
    }
    if (!next) break;
    pageParams = next;
  }
  return out;
}
