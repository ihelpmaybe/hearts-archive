/** Rail + mobileTab bags for ArchiveShell — peeled from archiveAppShellProps. */
import type { Hash } from "viem";
import type { ArchiveShellProps } from "./ArchiveShell";
import type { useArchiveComposeState } from "./useArchiveComposeState";
import type { useArchiveMoneyUiState } from "./useArchiveMoneyUiState";
import type { useArchiveSearchState } from "./useArchiveSearchState";
import type { useArchiveReaderState } from "./useArchiveReaderState";
import type { useArchiveShellChrome } from "./useArchiveShellChrome";
import type { useArchiveSessionWallet } from "./useArchiveSessionWallet";

type ShellRail = ArchiveShellProps["rail"];
type ShellMobile = ArchiveShellProps["mobileTab"];

type RailBags = {
  deskFace: boolean;
  galleryFace: boolean;
  studioFace: boolean;
  walletUiOff: boolean;
  w: ReturnType<typeof useArchiveSessionWallet>;
  s: ReturnType<typeof useArchiveSearchState>;
  c: ReturnType<typeof useArchiveComposeState>;
  m: ReturnType<typeof useArchiveMoneyUiState>;
  r: ReturnType<typeof useArchiveReaderState>;
  sh: ReturnType<typeof useArchiveShellChrome>;
  openShare: (h: Hash) => Promise<void>;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => Promise<void>;
  onLabToggle: (on: boolean) => void;
  refreshLikesOnly: () => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackupFile: (f: File) => Promise<void>;
  runA1A2Duel: () => Promise<void>;
};

export function buildArchiveAppRail(b: RailBags): ShellRail {
  const { w, s, c, m, r, sh } = b;
  return {
    tab: sh.tab,
    mobileToolsOpen: sh.mobileToolsOpen,
    setMobileToolsOpen: sh.setMobileToolsOpen,
    filter: s.filter,
    setFilter: s.setFilter,
    hasActiveSearch: s.hasActiveSearch,
    clearSearch: s.clearSearch,
    typeFilter: s.typeFilter,
    setTypeFilter: s.setTypeFilter,
    sortBy: s.sortBy,
    setSortBy: s.setSortBy,
    datePreset: s.datePreset,
    setDatePreset: s.setDatePreset,
    scope: s.scope,
    setScope: s.setScope,
    authorInput: s.authorInput,
    setAuthorInput: s.setAuthorInput,
    likesRefreshing: m.likesRefreshing,
    browsing: r.browsing,
    refreshLikesOnly: b.refreshLikesOnly,
    exportBackup: b.exportBackup,
    deskFace: b.deskFace,
    runA1A2Duel: b.runA1A2Duel,
    importBackupFile: b.importBackupFile,
    labOn: sh.labOn,
    onLabToggle: b.onLabToggle,
    hashInput: s.hashInput,
    setHashInput: s.setHashInput,
    reading: r.reading,
    openShare: b.openShare,
    closeReader: r.closeReader,
    galleryFace: b.galleryFace,
    incomplete: c.incomplete,
    setWriteMode: c.setWriteMode,
    setTab: sh.setTab,
    setCiteMsg: r.setCiteMsg,
    refreshLibrary: b.refreshLibrary,
    studioFace: b.studioFace,
    walletUiOff: b.walletUiOff,
    studioAddress: w.studioAddress,
    setStudioAddress: w.setStudioAddress,
  };
}

export function buildArchiveAppMobileTab(b: RailBags): ShellMobile {
  const { c, r, sh } = b;
  return {
    tab: sh.tab,
    mobileToolsOpen: sh.mobileToolsOpen,
    setMobileToolsOpen: sh.setMobileToolsOpen,
    setWriteMode: c.setWriteMode,
    setTab: sh.setTab,
    closeReader: r.closeReader,
    galleryFace: b.galleryFace,
    incomplete: c.incomplete,
    setCiteMsg: r.setCiteMsg,
    browsing: r.browsing,
    refreshLibrary: b.refreshLibrary,
  };
}
