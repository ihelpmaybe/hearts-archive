/** Publish + money host factories + bound actions — peeled from App. */
import type { Hash } from "viem";
import {
  makeMoneyHost,
  makePubHost,
} from "./archiveHostBags";
import {
  bindMoneyActions,
  bindPublishActions,
} from "./useArchiveBoundActions";
import type { useArchiveComposeState } from "./useArchiveComposeState";
import type { useArchiveMoneyUiState } from "./useArchiveMoneyUiState";
import type { useArchiveReaderState } from "./useArchiveReaderState";
import type { useArchiveShellChrome } from "./useArchiveShellChrome";
import type { useArchiveSessionWallet } from "./useArchiveSessionWallet";
import type { FrontBidEntry } from "./archive";
import type { MoneyHost } from "./archiveMoney";

type C = ReturnType<typeof useArchiveComposeState>;
type M = ReturnType<typeof useArchiveMoneyUiState>;
type R = ReturnType<typeof useArchiveReaderState>;
type Sh = ReturnType<typeof useArchiveShellChrome>;
type W = ReturnType<typeof useArchiveSessionWallet>;

export function useArchiveBoundHosts(opts: {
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
  publishSource: File | null;
  refreshRecentLocal: () => Promise<void>;
  load: (h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => Promise<void>;
  libraryCards: MoneyHost["libraryCards"];
  frontWinner: FrontBidEntry | null;
  loadLocalLibrary: () => Promise<void>;
}) {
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
    publishSource,
    refreshRecentLocal,
    load,
    refreshLibrary,
    libraryCards,
    frontWinner,
    loadLocalLibrary,
  } = opts;

  const pubHost = () =>
    makePubHost({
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
    });

  const { previewLocalPost, resetCompose, clickPublish, runPublish } =
    bindPublishActions(pubHost);

  const moneyHost = () =>
    makeMoneyHost({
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
    });

  const {
    copyCite,
    copyLink,
    tipAuthor,
    refreshLikesOnly,
    exportBackup,
    importBackupFile,
    buyFrontPage,
    runA1A2Duel,
    likeDoc,
  } = bindMoneyActions(moneyHost);

  return {
    previewLocalPost,
    resetCompose,
    clickPublish,
    runPublish,
    copyCite,
    copyLink,
    tipAuthor,
    refreshLikesOnly,
    exportBackup,
    importBackupFile,
    buyFrontPage,
    runA1A2Duel,
    likeDoc,
  };
}
