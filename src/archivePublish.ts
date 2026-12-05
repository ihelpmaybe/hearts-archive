/** Compose publish / preview / local test — peels + chain publish. */
import { pulsechain } from "wagmi/chains";
import { packArticle } from "./articleFormat";
import { findCatalogBySha256, upsertCatalog } from "./catalog";
import { putCachedDoc } from "./cache";
import {
  clearIncomplete,
  loadIncomplete,
  saveIncomplete,
} from "./incomplete";
import {
  parseTags,
  publishPrepared,
  sharePath,
} from "./protocol";
import { listShelf, pinToShelf } from "./shelf";
import { isAddressLike } from "./tipTokens";
import type { PublishHost } from "./archivePublishHost";
import { resetCompose } from "./archivePublishCompose";
import { publishLocalTest } from "./archivePublishLocal";

export type { PublishHost } from "./archivePublishHost";
export { previewLocalPost, resetCompose } from "./archivePublishCompose";
export { publishLocalTest } from "./archivePublishLocal";

export function clickPublish(h: PublishHost) {
  if (h.readOnlyFace) {
    h.setCiteMsg("Gallery is read-only — open Press or Studio to publish");
    return;
  }
  if (h.walletUiOff || !h.isConnected || !h.walletClient) {
    void publishLocalTest(h);
    return;
  }
  void runPublish(h, false);
}

export async function runPublish(h: PublishHost, resume: boolean) {
  if (!h.publishSource || !h.prepared || !h.walletClient || !h.publicClient || !h.address)
    return;
  h.setPublishing(true);
  h.setPubError(null);
  if (!resume) h.setChunks([]);
  h.setLastManifest(null);
  try {
    if (!h.studioFace && h.chainId !== pulsechain.id) {
      throw new Error("Wrong network — hit Switch to Pulse in the top bar.");
    }
    if (
      !resume &&
      h.costWei != null &&
      h.plsBalance &&
      h.plsBalance.value < (h.costWei * 12n) / 10n
    ) {
      throw new Error(
        "Not enough PLS for gas — add PLS or shorten the post.",
      );
    }
    if (!resume && h.prepared.sha256) {
      const known =
        h.entries.find((e) => e.sha256 === h.prepared!.sha256) ||
        listShelf().find((e) => e.sha256 === h.prepared!.sha256) ||
        (await findCatalogBySha256(h.prepared.sha256));
      if (known) {
        throw new Error(
          `Same text already archived (${known.hash.slice(0, 10)}…). Change the body to post again.`,
        );
      }
    }
    if (resume && h.incomplete && h.prepared.sha256 !== h.incomplete.sha256) {
      throw new Error(
        `Body changed — restore the stuck draft text (sha ${h.incomplete.sha256.slice(0, 12)}…) to retry.`,
      );
    }
    const tags = parseTags(h.tagsRaw);
    const { manifestHash, mimeType, chunkHashes, sha256, progress } =
      await publishPrepared({
        prepared: h.prepared,
        meta: {
          title: h.title,
          tags,
          summary: h.summary,
          lang: h.lang,
          license: h.license,
          replaces: h.replaces,
          telegram: h.telegram,
          twitter: h.twitter,
          tipWallet: h.tipWallet,
        },
        walletClient: h.walletClient,
        publicClient: h.publicClient,
        account: h.address,
        prior: resume
          ? h.incomplete?.progress?.length === h.prepared.parts.length
            ? h.incomplete.progress
            : h.chunks
          : undefined,
        onProgress: (p) => {
          h.setChunks(p);
          const row = saveIncomplete({
            id: h.incomplete?.id,
            title: h.title.trim() || h.publishSource!.name || "(untitled)",
            sha256: h.prepared!.sha256,
            mimeType: h.prepared!.mimeType,
            encoding: h.prepared!.encoding,
            originalBytes: h.prepared!.originalBytes,
            storedBytes: h.prepared!.storedBytes,
            partsCount: h.prepared!.parts.length,
            progress: p,
            tagsRaw: h.tagsRaw,
            note: "",
            summary: h.summary,
            lang: h.lang,
            license: h.license,
            replaces: h.replaces,
            cw: false,
            bodyText: h.bodyText,
            pictureText: h.pictureText,
          });
          h.setIncomplete(row);
        },
      });
    h.setChunks(progress);
    const shelfRow = {
      hash: manifestHash,
      from: h.address.toLowerCase(),
      timeStamp: Math.floor(Date.now() / 1000),
      title: h.title.trim() || h.publishSource.name || "(untitled)",
      mimeType,
      type: h.prepared.type,
      tags,
      summary: h.summary.trim() || undefined,
      sha256,
      encoding: h.prepared.encoding,
      replaces: h.replaces.trim() || undefined,
      chunkCount: chunkHashes.length,
      kind: "pulse-archive" as const,
      cw: false,
    };
    pinToShelf(shelfRow);
    await upsertCatalog([shelfRow]);
    const textBytes = new TextEncoder().encode(
      packArticle(h.pictureText, h.bodyText),
    );
    await putCachedDoc({
      hash: manifestHash,
      mimeType: mimeType || "text/plain;charset=utf-8",
      title: shelfRow.title,
      tags,
      summary: shelfRow.summary,
      type: h.prepared.type,
      sha256,
      encoding: h.prepared.encoding,
      replaces: shelfRow.replaces,
      cw: false,
      telegram: h.telegram.trim().replace(/^@+/g, "") || undefined,
      twitter: h.twitter.trim().replace(/^@+/g, "") || undefined,
      tipWallet:
        h.tipWallet.trim() && isAddressLike(h.tipWallet.trim())
          ? h.tipWallet.trim().toLowerCase()
          : undefined,
      from: h.address.toLowerCase(),
      postedAt: shelfRow.timeStamp,
      chunkCount: chunkHashes.length,
      bytes: textBytes.buffer.slice(
        textBytes.byteOffset,
        textBytes.byteOffset + textBytes.byteLength,
      ) as ArrayBuffer,
      savedAt: Date.now(),
    });
    clearIncomplete();
    h.setIncomplete(null);
    h.setLastManifest(manifestHash);
    resetCompose(h);
    window.location.hash = sharePath(manifestHash);
    h.setTab("library");
    await h.load(manifestHash);
    void h.refreshLibrary({ mode: "publish" });
  } catch (e) {
    h.setPubError(e instanceof Error ? e.message : String(e));
    h.setIncomplete(loadIncomplete());
  } finally {
    h.setPublishing(false);
  }
}
