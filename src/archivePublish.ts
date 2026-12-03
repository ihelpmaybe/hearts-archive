/** Compose / preview / publish — peeled from App. */
import { pulsechain } from "wagmi/chains";
import type { Hash } from "viem";
import { packArticle } from "./articleFormat";
import { LAB_FROM } from "./uiBits";
import { dedupeBySha256, dedupeFrontBids, type ArchiveEntry, type FrontBidEntry } from "./archive";
import { findCatalogBySha256, upsertCatalog } from "./catalog";
import { putCachedDoc } from "./cache";
import { clearDraft } from "./drafts";
import {
  clearIncomplete,
  loadIncomplete,
  saveIncomplete,
  type IncompletePublish,
} from "./incomplete";
import {
  isOpenPrintedDay,
  shiftUtcDay,
  utcTodayKey,
  type EditionView,
} from "./editions";
import {
  parseTags,
  publishPrepared,
  sharePath,
  sha256Hex,
  type ChunkProgress,
  type DocType,
  type PreparedPublish,
} from "./protocol";
import { listShelf, mergeShelfAndRemote, pinToShelf } from "./shelf";
import { isAddressLike } from "./tipTokens";

export type PublishHost = {
  readOnlyFace: boolean;
  walletUiOff: boolean;
  studioFace: boolean;
  isConnected: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  walletClient: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  publicClient: any;
  address?: `0x${string}`;
  chainId?: number;
  pictureText: string;
  bodyText: string;
  title: string;
  tagsRaw: string;
  summary: string;
  lang: string;
  license: string;
  replaces: string;
  telegram: string;
  twitter: string;
  tipWallet: string;
  bidForDay: string;
  publishSource: File | null;
  prepared: PreparedPublish | null;
  costWei: bigint | null;
  plsBalance?: { value: bigint };
  incomplete: IncompletePublish | null;
  chunks: ChunkProgress[];
  entries: ArchiveEntry[];
  setWriteMode: (m: "compose" | "preview") => void;
  setPubError: (s: string | null) => void;
  setTitle: (s: string) => void;
  setBodyText: (s: string) => void;
  setPictureText: (s: string) => void;
  setTagsRaw: (s: string) => void;
  setSummary: (s: string) => void;
  setLang: (s: string) => void;
  setLicense: (s: string) => void;
  setReplaces: (s: string) => void;
  setTelegram: (s: string) => void;
  setTwitter: (s: string) => void;
  setTipWallet: (s: string) => void;
  setChunks: (v: ChunkProgress[] | ((prev: ChunkProgress[]) => ChunkProgress[])) => void;
  setPublishing: (v: boolean) => void;
  setBidForDay: (d: string) => void;
  setFronts: (fn: (prev: FrontBidEntry[]) => FrontBidEntry[]) => void;
  setEntries: (fn: (prev: ArchiveEntry[]) => ArchiveEntry[]) => void;
  setLastManifest: (h: Hash | null) => void;
  setEditionDay: (d: EditionView) => void;
  setTab: (t: "library" | "post") => void;
  setCiteMsg: (s: string | null) => void;
  setIncomplete: (row: IncompletePublish | null) => void;
  closeReader: () => void;
  refreshRecentLocal: () => void | Promise<void>;
  load: (manifestHash: Hash, opts?: { goRead?: boolean }) => Promise<boolean>;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => Promise<void>;
};

export function previewLocalPost(h: PublishHost) {
  const packed = packArticle(h.pictureText, h.bodyText);
  if (!packed.trim() || packed === " ") {
    h.setPubError("Add a picture and/or body first.");
    return;
  }
  h.setPubError(null);
  h.setWriteMode("preview");
}

export function resetCompose(h: PublishHost) {
  clearDraft();
  h.setWriteMode("compose");
  h.setTitle("");
  h.setBodyText("");
  h.setPictureText("");
  h.setTagsRaw("");
  h.setSummary("");
  h.setLang("");
  h.setLicense("");
  h.setReplaces("");
  h.setTelegram("");
  h.setTwitter("");
  h.setTipWallet("");
  h.setChunks([]);
  h.setPubError(null);
}

/** Test publish: local shelf + A1 bid on current Open day. No wallet. */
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