/** uiValue half of shell props — peeled from archiveAppShellProps. */
import { buildArchiveUiProviderBag } from "./archiveUiProviderBag";
import { formatEditionShort } from "./editionNav";
import type { ArchiveUi } from "./archiveUi";
import type { useArchiveComposeState } from "./useArchiveComposeState";
import type { useArchiveMoneyUiState } from "./useArchiveMoneyUiState";
import type { useArchiveSearchState } from "./useArchiveSearchState";
import type { useArchiveReaderState } from "./useArchiveReaderState";
import type { useArchiveShellChrome } from "./useArchiveShellChrome";
import type { useArchiveSessionWallet } from "./useArchiveSessionWallet";
import type { useArchiveEditionKeys } from "./useArchiveEditionKeys";
import type { useArchivePressFace } from "./useArchivePressFace";
import type { PressLayout } from "./frontPage";
import type { FrontBidEntry } from "./archive";
import type { Hash } from "viem";

type Bags = {
  deskFace: boolean;
  galleryFace: boolean;
  studioFace: boolean;
  readOnlyFace: boolean;
  walletUiOff: boolean;
  wrongChain: boolean;
  w: ReturnType<typeof useArchiveSessionWallet>;
  s: ReturnType<typeof useArchiveSearchState>;
  c: ReturnType<typeof useArchiveComposeState>;
  m: ReturnType<typeof useArchiveMoneyUiState>;
  r: ReturnType<typeof useArchiveReaderState>;
  sh: ReturnType<typeof useArchiveShellChrome>;
  ed: ReturnType<typeof useArchiveEditionKeys>;
  face: ReturnType<typeof useArchivePressFace>;
  press: PressLayout;
  filtered: Parameters<typeof buildArchiveUiProviderBag>[0]["filtered"];
  frontWinner: FrontBidEntry | null;
  minOpenDay: string;
  maxOpenDay: string;
  a1PriceHint: string;
  editionOpen: boolean;
  leadPicture: string;
  likeCounts: Map<string, number>;
  shortFunds: boolean;
  canRetry: boolean;
  publishSource: File | null;
  load: (h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => Promise<void>;
  previewLocalPost: () => void;
  resetCompose: () => void;
  clickPublish: () => void;
  runPublish: (resume: boolean) => Promise<void>;
  copyCite: () => Promise<void>;
  copyLink: () => Promise<void>;
  tipAuthor: () => Promise<void>;
  buyFrontPage: () => Promise<void>;
  likeDoc: () => Promise<void>;
};

export function buildArchiveAppUiValue(b: Bags): ArchiveUi {
  const { w, s, c, m, r, sh, ed, face } = b;
  return buildArchiveUiProviderBag({
    a1PriceHint: b.a1PriceHint,
    a2Slot: face.a2Slot,
    a3Slot: face.a3Slot,
    activeInside: face.activeInside,
    activePage: face.activePage,
    editionCursorKey: ed.editionCursorKey,
    editionOpen: b.editionOpen,
    filtered: b.filtered,
    formatEditionShort,
    futureDisplayKey: ed.futureDisplayKey,
    hasSectionA: face.hasSectionA,
    insideBands: face.insideBands,
    leadPicture: b.leadPicture,
    maxOpenDay: b.maxOpenDay,
    minOpenDay: b.minOpenDay,
    pastDisplayKey: ed.pastDisplayKey,
    pickEditionDay: ed.pickEditionDay,
    press: b.press,
    sectionPages: face.sectionPages,
    stepEditionFuture: ed.stepEditionFuture,
    stepEditionPast: ed.stepEditionPast,
    todayKey: ed.todayKey,
    deskFace: b.deskFace,
    galleryFace: b.galleryFace,
    readOnlyFace: b.readOnlyFace,
    studioFace: b.studioFace,
    walletUiOff: b.walletUiOff,
    wrongChain: b.wrongChain,
    address: w.address,
    isConnected: w.isConnected,
    publicClient: w.publicClient,
    walletClient: w.walletClient,
    asciiPromptMsg: c.asciiPromptMsg,
    bidForDay: m.bidForDay,
    bodyText: c.bodyText,
    canRetry: b.canRetry,
    chunks: c.chunks,
    gasHint: c.gasHint,
    incomplete: c.incomplete,
    lang: c.lang,
    lastManifest: c.lastManifest,
    license: c.license,
    pictureText: c.pictureText,
    prepared: c.prepared,
    pubError: c.pubError,
    publishSource: b.publishSource,
    publishing: c.publishing,
    replaces: c.replaces,
    setAsciiPromptMsg: c.setAsciiPromptMsg,
    setBidForDay: m.setBidForDay,
    setBodyText: c.setBodyText,
    setChunks: c.setChunks,
    setEditionDay: sh.setEditionDay,
    setFrontAmount: m.setFrontAmount,
    setIncomplete: c.setIncomplete,
    setLang: c.setLang,
    setLastManifest: c.setLastManifest,
    setLicense: c.setLicense,
    setPaperPage: sh.setPaperPage,
    setPictureText: c.setPictureText,
    setPubError: c.setPubError,
    setReplaces: c.setReplaces,
    setSummary: c.setSummary,
    setTagsRaw: c.setTagsRaw,
    setTelegram: c.setTelegram,
    setTipAmount: m.setTipAmount,
    setTipCustom: m.setTipCustom,
    setTipTokenId: m.setTipTokenId,
    setTipWallet: c.setTipWallet,
    setTitle: c.setTitle,
    setTwitter: c.setTwitter,
    setWriteMode: c.setWriteMode,
    shortFunds: b.shortFunds,
    summary: c.summary,
    tagsRaw: c.tagsRaw,
    telegram: c.telegram,
    tipAmount: m.tipAmount,
    tipTokenId: m.tipTokenId,
    tipWallet: c.tipWallet,
    title: c.title,
    twitter: c.twitter,
    writeMode: c.writeMode,
    browseError: r.browseError,
    browsing: r.browsing,
    doc: r.doc,
    frontAmount: m.frontAmount,
    frontError: m.frontError,
    frontOk: m.frontOk,
    frontWinner: b.frontWinner,
    fronting: m.fronting,
    hasActiveSearch: s.hasActiveSearch,
    labNote: sh.labNote,
    labOn: sh.labOn,
    likeCounts: b.likeCounts,
    likeError: m.likeError,
    likeOk: m.likeOk,
    likes: m.likes,
    liking: m.liking,
    load: b.load,
    readError: r.readError,
    reading: r.reading,
    recentTips: m.recentTips,
    tipping: m.tipping,
    backupMsg: m.backupMsg,
    buyFrontPage: b.buyFrontPage,
    clickPublish: b.clickPublish,
    clearSearch: s.clearSearch,
    closeReader: r.closeReader,
    copyCite: b.copyCite,
    copyLink: b.copyLink,
    likeDoc: b.likeDoc,
    previewLocalPost: b.previewLocalPost,
    refreshLibrary: b.refreshLibrary,
    resetCompose: b.resetCompose,
    runPublish: b.runPublish,
    setTab: sh.setTab,
    tipAuthor: b.tipAuthor,
    tipError: m.tipError,
    tipOk: m.tipOk,
  });
}
