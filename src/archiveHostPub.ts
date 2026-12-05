/** PublishHost bag — peeled from archiveHostBags. */
import type { Hash } from "viem";
import type * as pubApi from "./archivePublish";
import type { useArchiveComposeState } from "./useArchiveComposeState";
import type { useArchiveMoneyUiState } from "./useArchiveMoneyUiState";
import type { useArchiveReaderState } from "./useArchiveReaderState";
import type { useArchiveShellChrome } from "./useArchiveShellChrome";
import type { useArchiveSessionWallet } from "./useArchiveSessionWallet";

type C = ReturnType<typeof useArchiveComposeState>;
type M = ReturnType<typeof useArchiveMoneyUiState>;
type R = ReturnType<typeof useArchiveReaderState>;
type Sh = ReturnType<typeof useArchiveShellChrome>;
type W = ReturnType<typeof useArchiveSessionWallet>;

export function makePubHost(opts: {
  readOnlyFace: boolean;
  walletUiOff: boolean;
  studioFace: boolean;
  w: W;
  c: C;
  m: M;
  r: R;
  sh: Sh;
  publishSource: File | null;
  refreshRecentLocal: () => Promise<void>;
  load: (h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => Promise<void>;
}): pubApi.PublishHost {
  const {
    readOnlyFace,
    walletUiOff,
    studioFace,
    w,
    c,
    m,
    r,
    sh,
    publishSource,
    refreshRecentLocal,
    load,
    refreshLibrary,
  } = opts;
  return {
    readOnlyFace,
    walletUiOff,
    studioFace,
    isConnected: w.isConnected,
    walletClient: w.walletClient,
    publicClient: w.publicClient,
    address: w.address,
    chainId: w.chainId,
    pictureText: c.pictureText,
    bodyText: c.bodyText,
    title: c.title,
    tagsRaw: c.tagsRaw,
    summary: c.summary,
    lang: c.lang,
    license: c.license,
    replaces: c.replaces,
    telegram: c.telegram,
    twitter: c.twitter,
    tipWallet: c.tipWallet,
    bidForDay: m.bidForDay,
    publishSource,
    prepared: c.prepared,
    costWei: c.costWei,
    plsBalance: w.plsBalance,
    incomplete: c.incomplete,
    chunks: c.chunks,
    entries: r.entries,
    setWriteMode: c.setWriteMode,
    setPubError: c.setPubError,
    setTitle: c.setTitle,
    setBodyText: c.setBodyText,
    setPictureText: c.setPictureText,
    setTagsRaw: c.setTagsRaw,
    setSummary: c.setSummary,
    setLang: c.setLang,
    setLicense: c.setLicense,
    setReplaces: c.setReplaces,
    setTelegram: c.setTelegram,
    setTwitter: c.setTwitter,
    setTipWallet: c.setTipWallet,
    setChunks: c.setChunks,
    setPublishing: c.setPublishing,
    setBidForDay: m.setBidForDay,
    setFronts: m.setFronts,
    setEntries: r.setEntries,
    setLastManifest: c.setLastManifest,
    setEditionDay: sh.setEditionDay,
    setTab: sh.setTab,
    setCiteMsg: r.setCiteMsg,
    setIncomplete: c.setIncomplete,
    closeReader: r.closeReader,
    refreshRecentLocal,
    load,
    refreshLibrary,
  };
}
