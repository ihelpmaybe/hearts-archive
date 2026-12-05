/** LoadHost bag — peeled from archiveHostBags. */
import type * as loadApi from "./archiveLoad";
import type { useArchiveMoneyUiState } from "./useArchiveMoneyUiState";
import type { useArchiveSearchState } from "./useArchiveSearchState";
import type { useArchiveReaderState } from "./useArchiveReaderState";
import type { useArchiveShellChrome } from "./useArchiveShellChrome";
import type { useArchiveSessionWallet } from "./useArchiveSessionWallet";

type M = ReturnType<typeof useArchiveMoneyUiState>;
type S = ReturnType<typeof useArchiveSearchState>;
type R = ReturnType<typeof useArchiveReaderState>;
type Sh = ReturnType<typeof useArchiveShellChrome>;
type W = ReturnType<typeof useArchiveSessionWallet>;

export function makeLoadHost(opts: {
  w: W;
  s: S;
  m: M;
  r: R;
  sh: Sh;
  refreshRecentLocal: () => Promise<void>;
}): loadApi.LoadHost {
  const { w, s, m, r, sh, refreshRecentLocal } = opts;
  return {
    publicClient: w.publicClient,
    archiveOnly: s.archiveOnly,
    authorInput: s.authorInput,
    likes: m.likes,
    fronts: m.fronts,
    refreshRecentLocal,
    openHashRef: r.openHashRef,
    entriesRef: r.entriesRef,
    loadRef: r.loadRef,
    refreshLibraryRef: r.refreshLibraryRef,
    setDoc: r.setDoc,
    setLoadSource: r.setLoadSource,
    setHashInput: s.setHashInput,
    setEntries: r.setEntries,
    setTab: sh.setTab,
    setReadError: r.setReadError,
    setCiteMsg: r.setCiteMsg,
    setLikeOk: m.setLikeOk,
    setTipOk: m.setTipOk,
    setTipError: m.setTipError,
    setReading: r.setReading,
    setBrowsing: r.setBrowsing,
    setBrowseError: r.setBrowseError,
    setLikes: m.setLikes,
    setFronts: m.setFronts,
  };
}
