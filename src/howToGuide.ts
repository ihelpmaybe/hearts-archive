/**
 * Local how-to when the Open paper has no real story yet.
 * Lands as A1 and opens as a full article.
 */
import type { Hash } from "viem";
import type { ArchiveEntry, FrontBidEntry } from "./archive";
import { packArticle } from "./articleFormat";
import { putCachedDoc } from "./cache";
import { upsertCatalog } from "./catalog";
import { pinToShelf } from "./shelf";
import {
  shiftUtcDay,
  utcDayStartSec,
  utcTodayKey,
} from "./editions";
import { LAB_FROM } from "./uiBits";
import { sha256Hex } from "./protocol";
import { GUIDE_ASCII_MARK, publishGuideBody } from "./howToGuideArt";

const GUIDE_TAG = "hearts-archive-publish-howto-v5";

export type HowToGuide = {
  entry: ArchiveEntry;
  front: FrontBidEntry;
  dayKey: string;
};

export async function publishGuideHashForDay(openDay: string): Promise<Hash> {
  const seed = `${GUIDE_TAG}:${openDay}`;
  const digest = await sha256Hex(new TextEncoder().encode(seed));
  return (`0x${digest}`) as Hash;
}

export function isPublishGuideEntry(entry: {
  from?: string;
  tags?: string[];
  title?: string;
}): boolean {
  if ((entry.from || "").toLowerCase() !== LAB_FROM) return false;
  if (entry.tags?.includes("guide") || entry.tags?.includes("howto")) return true;
  return (entry.title || "").toUpperCase().includes("HOW TO PUBLISH");
}

export function isPublishGuideFront(
  b: FrontBidEntry,
  guideHash?: string | null,
): boolean {
  if (guideHash && b.manifest.toLowerCase() === guideHash.toLowerCase()) {
    return true;
  }
  return (b.from || "").toLowerCase() === LAB_FROM && !!guideHash;
}

/** Open-day publish guide — fills an empty paper as A1. */
export async function buildPublishGuide(
  openDay = shiftUtcDay(utcTodayKey(), 1),
): Promise<HowToGuide> {
  const hash = await publishGuideHashForDay(openDay);
  const digest = hash.slice(2);
  const bidHash = (`0x${digest.replace(/.$/, "b")}`) as Hash;
  const start = utcDayStartSec(openDay);
  const now = Math.floor(Date.now() / 1000);
  /** Must be before the open day starts so the bid counts for that paper. */
  const filedAt = Math.min(now - 60, start - 60);
  const title = "HOW TO PUBLISH ON THIS PAPER";
  const summary =
    "No story yet — local publish guide. Desk = DEV ONLY. Real app = Press ZIP → START.cmd.";

  const entry: ArchiveEntry = {
    hash,
    from: LAB_FROM,
    timeStamp: filedAt,
    title,
    mimeType: "text/plain",
    type: "text",
    tags: ["guide", "publish", "howto", "local"],
    summary,
    chunkCount: 1,
    kind: "pulse-archive",
  };

  const front: FrontBidEntry = {
    hash: bidHash,
    from: LAB_FROM,
    timeStamp: filedAt - 30,
    manifest: hash,
    valueWei: 50n * 10n ** 18n,
    forDay: openDay,
  };

  const packed = packArticle(GUIDE_ASCII_MARK, publishGuideBody());
  const bytes = new TextEncoder().encode(packed);
  await putCachedDoc({
    hash,
    mimeType: "text/plain",
    title,
    tags: entry.tags,
    summary,
    type: "text",
    from: LAB_FROM,
    postedAt: filedAt,
    chunkCount: 1,
    bytes: bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength,
    ) as ArrayBuffer,
    savedAt: Date.now(),
  });
  await upsertCatalog([entry]);
  pinToShelf({
    hash,
    from: LAB_FROM,
    timeStamp: filedAt,
    title,
    mimeType: "text/plain",
    type: "text",
    tags: entry.tags,
    summary,
    chunkCount: 1,
    kind: "pulse-archive",
  });

  return { entry, front, dayKey: openDay };
}

/** @deprecated use buildPublishGuide */
export const buildHowToGuide = buildPublishGuide;
