import { useCallback, useEffect, useMemo, useState } from "react";
import type { Hash } from "viem";
import { ArchiveAppFrame } from "./ArchiveAppFrame";
import {
  isDeskFace,
  isGalleryFace,
  isReadOnlyFace,
  isStudioFace,
} from "./archiveFace";
import { buildArchiveAppShellProps } from "./archiveAppShellProps";
import { makeLoadHost } from "./archiveHostBags";
import { useArchiveBoot } from "./useArchiveBoot";
import { useArchiveLabToggle } from "./useArchiveLabToggle";
import { useArchiveOpenA1Lead } from "./useArchiveOpenA1Lead";
import { useArchiveToastClears } from "./useToastClear";
import {
  useArchiveDocumentTitle,
  useArchiveLibraryKeys,
  useArchiveOffline,
} from "./useArchiveChromeEffects";
import { useStudioDesktopBlocked } from "./StudioDesktopGate";
import { countLikesByManifest } from "./archive";
import { useArchivePressFace } from "./useArchivePressFace";
import { listCachedSummaries } from "./cache";
import { useArchiveComposeState } from "./useArchiveComposeState";
import { useArchiveMoneyUiState } from "./useArchiveMoneyUiState";
import { useArchiveAppDraft } from "./useArchiveAppDraft";
import { useArchiveLibraryQuery } from "./useArchiveLibraryQuery";
import { useArchivePublishPrepare } from "./useArchivePublishPrepare";
import { useArchiveEditionKeys } from "./useArchiveEditionKeys";
import { useArchiveHashRoute } from "./useArchiveHashRoute";
import { useArchiveFrontFloor } from "./useArchiveFrontFloor";
import { useArchiveSearchState } from "./useArchiveSearchState";
import { useArchiveSessionWallet } from "./useArchiveSessionWallet";
import { useArchiveReaderState } from "./useArchiveReaderState";
import { useArchiveShellChrome } from "./useArchiveShellChrome";
import { useArchiveLoadPipeline } from "./useArchiveLoadPipeline";
import { useArchiveBoundHosts } from "./useArchiveBoundHosts";
import { useArchivePersistEffects } from "./useArchivePersistEffects";

export function App() {
  const deskFace = isDeskFace();
  const galleryFace = isGalleryFace();
  const studioFace = isStudioFace();
  const readOnlyFace = isReadOnlyFace();
  const studioDesktopBlocked = useStudioDesktopBlocked();

  const w = useArchiveSessionWallet(studioFace);
  const s = useArchiveSearchState();
  const c = useArchiveComposeState();
  const m = useArchiveMoneyUiState();
  const r = useArchiveReaderState();
  const sh = useArchiveShellChrome();
  const [recentLocal, setRecentLocal] = useState<
    { hash: Hash; title: string; mimeType: string; savedAt: number }[]
  >([]);

  const wrongChain = w.wrongChainInjected;
  /** Desk: local publish. Gallery: read-only. Press/Studio: wallets unless Lab. */
  const walletUiOff = deskFace || sh.labOn;

  useEffect(() => {
    r.entriesRef.current = r.entries;
  }, [r.entries, r.entriesRef]);

  const refreshRecentLocal = useCallback(async () => {
    const next = await listCachedSummaries();
    setRecentLocal((prev) => {
      if (
        prev.length === next.length &&
        prev.every(
          (p, i) =>
            p.hash === next[i]?.hash && p.savedAt === next[i]?.savedAt,
        )
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  useArchiveAppDraft(c, sh);

  const loadHost = () =>
    makeLoadHost({ w, s, m, r, sh, refreshRecentLocal });

  const { load, loadLocalLibrary, refreshLibrary, openShare } =
    useArchiveLoadPipeline(loadHost, {
      loadRef: r.loadRef,
      refreshLibraryRef: r.refreshLibraryRef,
    });


  const likeCounts = useMemo(
    () => countLikesByManifest(m.likes),
    [m.likes],
  );

  useArchiveHashRoute({
    openShare,
    openHashRef: r.openHashRef,
    setDoc: r.setDoc,
    setReading: r.setReading,
    setReadError: r.setReadError,
    setLoadSource: r.setLoadSource,
  });

  useArchivePersistEffects(m.fronts, m.bidForDay, m.setBidForDay);

  useArchiveOpenA1Lead({
    editionDay: sh.editionDay,
    entries: r.entries,
    fronts: m.fronts,
    setFronts: m.setFronts,
  });

  useArchiveBoot({
    loadLocalLibrary,
    refreshRecentLocal,
    setLikes: m.setLikes,
    setFronts: m.setFronts,
    setEntries: r.setEntries,
    setLabNote: sh.setLabNote,
    setEditionDay: sh.setEditionDay,
    setPaperPage: sh.setPaperPage,
    setTab: sh.setTab,
  });

  const publishSource = useArchivePublishPrepare({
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
    setPrepared: c.setPrepared,
    setGasHint: c.setGasHint,
    setCostWei: c.setCostWei,
  });

  const {
    filtered,
    libraryCards,
    press,
    frontWinner,
    minOpenDay,
    maxOpenDay,
    a1PriceHint,
    editionOpen,
    leadPicture,
  } = useArchiveLibraryQuery({
    entries: r.entries,
    fronts: m.fronts,
    recentLocal,
    filter: s.filter,
    typeFilter: s.typeFilter,
    scope: s.scope,
    datePreset: s.datePreset,
    sortBy: s.sortBy,
    searchBodies: s.searchBodies,
    expandSeries: r.expandSeries,
    editionDay: sh.editionDay,
    bidForDay: m.bidForDay,
  });

  const shortFunds =
    !!w.plsBalance &&
    c.costWei != null &&
    w.plsBalance.value < (c.costWei * 12n) / 10n;

  const {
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
  } = useArchiveBoundHosts({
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
  });

  useArchiveFrontFloor({
    docManifest: r.doc?.manifestHash,
    frontWinner,
    frontAmount: m.frontAmount,
    setFrontAmount: m.setFrontAmount,
  });

  const canRetry = c.chunks.some((ch) => ch.status === "error");

  useArchiveToastClears({
    citeMsg: r.citeMsg,
    setCiteMsg: r.setCiteMsg,
    likeOk: m.likeOk,
    setLikeOk: m.setLikeOk,
    tipOk: m.tipOk,
    setTipOk: m.setTipOk,
    backupMsg: m.backupMsg,
    setBackupMsg: m.setBackupMsg,
    frontOk: m.frontOk,
    setFrontOk: m.setFrontOk,
  });

  useArchiveOffline(sh.setOffline);

  const ed = useArchiveEditionKeys({
    editionDay: sh.editionDay,
    setEditionDay: sh.setEditionDay,
    setPaperPage: sh.setPaperPage,
    setBidForDay: m.setBidForDay,
  });

  const face = useArchivePressFace(press, editionOpen, sh.paperPage);

  useArchiveDocumentTitle({
    tab: sh.tab,
    docTitle: r.doc?.title,
    editionCursorKey: ed.editionCursorKey,
    todayKey: ed.todayKey,
    yesterdayKey: ed.yesterdayKey,
    tomorrowKey: ed.tomorrowKey,
  });

  useArchiveLibraryKeys({
    tab: sh.tab,
    pressFlat: press.flat,
    doc: r.doc,
    load,
    closeReader: r.closeReader,
  });

  const onLabToggle = useArchiveLabToggle(
    sh.setLabOn,
    sh.setLabNote,
    m.setLikes,
    m.setFronts,
    r.setEntries,
  );

  const { uiValue, rail, mobileTab } = buildArchiveAppShellProps({
    deskFace,
    galleryFace,
    studioFace,
    readOnlyFace,
    walletUiOff,
    wrongChain,
    w,
    s,
    c,
    m,
    r,
    sh,
    ed,
    face,
    press,
    filtered,
    frontWinner,
    minOpenDay,
    maxOpenDay,
    a1PriceHint,
    editionOpen,
    leadPicture,
    likeCounts,
    shortFunds,
    canRetry,
    publishSource,
    load,
    openShare,
    refreshLibrary,
    onLabToggle,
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
  });

  return (
    <ArchiveAppFrame
      studioDesktopBlocked={studioDesktopBlocked}
      mobileToolsOpen={sh.mobileToolsOpen}
      galleryFace={galleryFace}
      studioFace={studioFace}
      offline={sh.offline}
      citeMsg={r.citeMsg}
      tab={sh.tab}
      uiValue={uiValue}
      rail={rail}
      mobileTab={mobileTab}
    />
  );
}

