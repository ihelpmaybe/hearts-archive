/** Local / desk test publish — peeled from archivePublish. */
import type { Hash } from "viem";
import { packArticle } from "./articleFormat";
import { LAB_FROM } from "./uiBits";
import { dedupeBySha256, dedupeFrontBids } from "./archive";
import { upsertCatalog } from "./catalog";
import { putCachedDoc } from "./cache";
import {
  isOpenPrintedDay,
  shiftUtcDay,
  utcTodayKey,
} from "./editions";
import { parseTags, sha256Hex, type DocType } from "./protocol";
import { listShelf, mergeShelfAndRemote, pinToShelf } from "./shelf";
import { isAddressLike } from "./tipTokens";
import type { PublishHost } from "./archivePublishHost";
import { resetCompose } from "./archivePublishCompose";

export async function publishLocalTest(h: PublishHost) {
  const packed = packArticle(h.pictureText, h.bodyText);
  if (!packed.trim() || packed === " ") {
    h.setPubError("Add a picture and/or body first.");
    return;
  }
  h.setPublishing(true);
  h.setPubError(null);
  try {
    const bytes = new TextEncoder().encode(packed);
    const digest = await sha256Hex(bytes);
    const manifestHash = (`0x${digest}`) as Hash;
    const mimeType = "text/plain;charset=utf-8";
    const now = Math.floor(Date.now() / 1000);
    const t = (h.title.trim() || "(test)").slice(0, 72);
    const tags = parseTags(h.tagsRaw);
    const forDay = isOpenPrintedDay(h.bidForDay)
      ? h.bidForDay
      : shiftUtcDay(utcTodayKey(), 1);
    h.setBidForDay(forDay);
    const shelfRow = {
      hash: manifestHash,
      from: LAB_FROM,
      timeStamp: now,
      title: t,
      mimeType,
      type: "text" as DocType,
      tags,
      summary: h.summary.trim().slice(0, 80) || undefined,
      sha256: `0x${digest}`,
      encoding: "raw" as const,
      replaces: h.replaces.trim() || undefined,
      chunkCount: 1,
      kind: "pulse-archive" as const,
      cw: false,
    };
    pinToShelf(shelfRow);
    await upsertCatalog([shelfRow]);
    await putCachedDoc({
      hash: manifestHash,
      mimeType,
      title: t,
      tags,
      summary: shelfRow.summary,
      type: "text",
      sha256: shelfRow.sha256,
      encoding: "raw",
      replaces: shelfRow.replaces,
      cw: false,
      telegram: h.telegram.trim().replace(/^@+/g, "") || undefined,
      twitter: h.twitter.trim().replace(/^@+/g, "") || undefined,
      tipWallet:
        h.tipWallet.trim() && isAddressLike(h.tipWallet.trim())
          ? h.tipWallet.trim().toLowerCase()
          : undefined,
      from: LAB_FROM,
      postedAt: now,
      chunkCount: 1,
      bytes: bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
      ) as ArrayBuffer,
      savedAt: Date.now(),
    });
    h.setFronts((prev) =>
      dedupeFrontBids([
        {
          hash: (`0x${digest.slice(0, 63)}a`) as Hash,
          from: LAB_FROM,
          timeStamp: now,
          manifest: manifestHash,
          valueWei: 25n * 10n ** 18n,
          forDay,
        },
        ...prev,
      ]),
    );
    h.setEntries((prev) =>
      dedupeBySha256(mergeShelfAndRemote(listShelf(), prev)),
    );
    h.setLastManifest(manifestHash);
    resetCompose(h);
    h.closeReader();
    h.setEditionDay(forDay);
    h.setTab("library");
    void h.refreshRecentLocal();
  } catch (e) {
    h.setPubError(e instanceof Error ? e.message : String(e));
  } finally {
    h.setPublishing(false);
  }
}
