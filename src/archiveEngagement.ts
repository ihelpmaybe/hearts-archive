/** Like / front-bid collectors — peeled from archive.ts */
import type { Hash, Hex } from "viem";
import {
  MIN_LIKE_WEI,
  tryParseFrontBid,
  tryParseLike,
} from "./protocol";
import { isDustFrontWei } from "./griefFilter";
import { fromHash, txValueWei, type V2Tx } from "./archiveExplorer";
import type { FrontBidEntry, LikeEntry } from "./archiveTypes";
import { frontBidPrintedDay } from "./archiveFrontDay";

export function collectLikes(rows: V2Tx[]): LikeEntry[] {
  const out: LikeEntry[] = [];
  for (const tx of rows) {
    if (tx.result === "error" || tx.status === "error") continue;
    if (!tx.raw_input || tx.raw_input === "0x") continue;
    const like = tryParseLike(tx.raw_input as Hex);
    if (!like) continue;
    if (txValueWei(tx) < MIN_LIKE_WEI) continue;
    const ts = tx.timestamp ? Date.parse(tx.timestamp) / 1000 : 0;
    out.push({
      hash: tx.hash.toLowerCase() as Hash,
      from: fromHash(tx),
      timeStamp: Number.isFinite(ts) ? ts : 0,
      manifest: like.manifest,
    });
  }
  return out;
}

/** Unique likes per (manifest, from) — latest wins. Extra PLS ≠ extra likes. */
export function dedupeLikes(likes: LikeEntry[]): LikeEntry[] {
  const seen = new Set<string>();
  const out: LikeEntry[] = [];
  const sorted = [...likes].sort((a, b) => b.timeStamp - a.timeStamp);
  for (const l of sorted) {
    const key = `${l.manifest}:${l.from}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(l);
  }
  return out;
}

export function countLikesByManifest(likes: LikeEntry[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const l of dedupeLikes(likes)) {
    map.set(l.manifest, (map.get(l.manifest) || 0) + 1);
  }
  return map;
}

export function hasLiked(
  likes: LikeEntry[],
  manifest: string,
  from: string,
): boolean {
  const m = manifest.toLowerCase();
  const a = from.toLowerCase();
  return dedupeLikes(likes).some((l) => l.manifest === m && l.from === a);
}

export function collectFrontBids(rows: V2Tx[]): FrontBidEntry[] {
  const out: FrontBidEntry[] = [];
  for (const tx of rows) {
    if (tx.result === "error" || tx.status === "error") continue;
    if (!tx.raw_input || tx.raw_input === "0x") continue;
    const bid = tryParseFrontBid(tx.raw_input as Hex);
    if (!bid) continue;
    const valueWei = txValueWei(tx);
    if (valueWei <= 0n || isDustFrontWei(valueWei)) continue;
    const ts = tx.timestamp ? Date.parse(tx.timestamp) / 1000 : 0;
    out.push({
      hash: tx.hash.toLowerCase() as Hash,
      from: fromHash(tx),
      timeStamp: Number.isFinite(ts) ? ts : 0,
      manifest: bid.manifest,
      valueWei,
      ...(bid.forDay ? { forDay: bid.forDay } : {}),
    });
  }
  return out;
}

/** One winning bid per (printed day, manifest) — highest PLS, newer wins ties. */
export function dedupeFrontBids(bids: FrontBidEntry[]): FrontBidEntry[] {
  const best = new Map<string, FrontBidEntry>();
  for (const b of bids) {
    const day = frontBidPrintedDay(b) || "_";
    const key = `${day}:${b.manifest.toLowerCase()}`;
    const prev = best.get(key);
    if (
      !prev ||
      b.valueWei > prev.valueWei ||
      (b.valueWei === prev.valueWei && b.timeStamp > prev.timeStamp)
    ) {
      best.set(key, b);
    }
  }
  return [...best.values()].sort((a, b) => {
    if (b.valueWei !== a.valueWei) return b.valueWei > a.valueWei ? 1 : -1;
    return b.timeStamp - a.timeStamp;
  });
}

/** Absolute front-page winner across all bids. */
export function winningFrontBid(bids: FrontBidEntry[]): FrontBidEntry | null {
  const ranked = dedupeFrontBids(bids);
  return ranked[0] || null;
}

export function bidForManifest(
  bids: FrontBidEntry[],
  manifest: string,
): FrontBidEntry | null {
  const m = manifest.toLowerCase();
  return (
    dedupeFrontBids(bids).find((b) => b.manifest.toLowerCase() === m) || null
  );
}
