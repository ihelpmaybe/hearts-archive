/** MoneyHost bag — peeled from archiveHostBags. */
import type * as money from "./archiveMoney";
import type { useArchiveComposeState } from "./useArchiveComposeState";
import type { useArchiveMoneyUiState } from "./useArchiveMoneyUiState";
import type { useArchiveReaderState } from "./useArchiveReaderState";
import type { useArchiveShellChrome } from "./useArchiveShellChrome";
import type { useArchiveSessionWallet } from "./useArchiveSessionWallet";
import type { FrontBidEntry } from "./archive";

type C = ReturnType<typeof useArchiveComposeState>;
type M = ReturnType<typeof useArchiveMoneyUiState>;
type R = ReturnType<typeof useArchiveReaderState>;
type Sh = ReturnType<typeof useArchiveShellChrome>;
type W = ReturnType<typeof useArchiveSessionWallet>;

export function makeMoneyHost(opts: {
  readOnlyFace: boolean;
  walletUiOff: boolean;
  wrongChain: boolean;
  studioFace: boolean;
  deskFace: boolean;
  w: W;
  c: C;
  m: M;
  r: R;
  sh: Sh;
  libraryCards: money.MoneyHost["libraryCards"];
  frontWinner: FrontBidEntry | null;
  loadLocalLibrary: () => Promise<void>;
}): money.MoneyHost {
  const {
    readOnlyFace,
    walletUiOff,
    wrongChain,
    studioFace,
    deskFace,
    w,
    c,
    m,
    r,
    sh,
    libraryCards,
    frontWinner,
    loadLocalLibrary,
  } = opts;
  return {
    readOnlyFace,
    walletUiOff,
    wrongChain,
    studioFace,
    deskFace,
    address: w.address,
    walletClient: w.walletClient,
    publicClient: w.publicClient,
    sendTransactionAsync: w.sendTransactionAsync,
    chainId: w.chainId,
    doc: r.doc,
    tipAmount: m.tipAmount,
    tipTokenId: m.tipTokenId,
    tipCustom: m.tipCustom,
    frontAmount: m.frontAmount,
    bidForDay: m.bidForDay,
    lastManifest: c.lastManifest,
    likes: m.likes,
    fronts: m.fronts,
    libraryCards,
    frontWinner,
    setTipError: m.setTipError,
    setTipOk: m.setTipOk,
    setTipping: m.setTipping,
    setCiteMsg: r.setCiteMsg,
    setRecentTips: m.setRecentTips,
    setLikes: m.setLikes,
    setFronts: m.setFronts,
    setLiking: m.setLiking,
    setLikeError: m.setLikeError,
    setLikeOk: m.setLikeOk,
    setFronting: m.setFronting,
    setFrontError: m.setFrontError,
    setFrontOk: m.setFrontOk,
    setEditionDay: sh.setEditionDay,
    setBidForDay: m.setBidForDay,
    setLastManifest: c.setLastManifest,
    setBackupMsg: m.setBackupMsg,
    setBrowseError: r.setBrowseError,
    setLikesRefreshing: m.setLikesRefreshing,
    setEntries: r.setEntries,
    setTab: sh.setTab,
    closeReader: r.closeReader,
    loadLocalLibrary,
  };
}
