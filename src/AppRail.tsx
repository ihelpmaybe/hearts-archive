import type { DatePreset, SearchScope, SearchSort } from "./search";
import { AppRailSearch } from "./AppRailSearch";
import { AppRailActions } from "./AppRailActions";

type Tab = "library" | "post";

/** Left/top chrome: search drawer + write/sync/wallet actions. */
export function AppRail(props: {
  tab: Tab;
  mobileToolsOpen: boolean;
  setMobileToolsOpen: (v: boolean | ((o: boolean) => boolean)) => void;
  filter: string;
  setFilter: (v: string) => void;
  hasActiveSearch: boolean;
  clearSearch: () => void;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
  sortBy: SearchSort;
  setSortBy: (v: SearchSort) => void;
  datePreset: DatePreset;
  setDatePreset: (v: DatePreset) => void;
  scope: SearchScope;
  setScope: (v: SearchScope) => void;
  authorInput: string;
  setAuthorInput: (v: string) => void;
  likesRefreshing: boolean;
  browsing: boolean;
  refreshLikesOnly: () => void | Promise<void>;
  exportBackup: () => void | Promise<void>;
  deskFace: boolean;
  runA1A2Duel: () => void | Promise<void>;
  importBackupFile: (f: File) => void | Promise<void>;
  labOn: boolean;
  onLabToggle: (on: boolean) => void;
  hashInput: string;
  setHashInput: (v: string) => void;
  reading: boolean;
  openShare: (h: `0x${string}`) => void | Promise<void>;
  closeReader: () => void;
  galleryFace: boolean;
  incomplete: unknown;
  setWriteMode: (m: "compose" | "preview") => void;
  setTab: (t: Tab) => void;
  setCiteMsg: (s: string | null) => void;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => void | Promise<void>;
  studioFace: boolean;
  walletUiOff: boolean;
  studioAddress: string | null;
  setStudioAddress: (a: string | null) => void;
}) {
  const p = props;

  return (
    <nav className="rail" aria-label="Tools">
      {p.tab === "library" && (
        <AppRailSearch
          mobileToolsOpen={p.mobileToolsOpen}
          setMobileToolsOpen={p.setMobileToolsOpen}
          filter={p.filter}
          setFilter={p.setFilter}
          hasActiveSearch={p.hasActiveSearch}
          clearSearch={p.clearSearch}
          typeFilter={p.typeFilter}
          setTypeFilter={p.setTypeFilter}
          sortBy={p.sortBy}
          setSortBy={p.setSortBy}
          datePreset={p.datePreset}
          setDatePreset={p.setDatePreset}
          scope={p.scope}
          setScope={p.setScope}
          authorInput={p.authorInput}
          setAuthorInput={p.setAuthorInput}
          likesRefreshing={p.likesRefreshing}
          browsing={p.browsing}
          refreshLikesOnly={p.refreshLikesOnly}
          exportBackup={p.exportBackup}
          deskFace={p.deskFace}
          runA1A2Duel={p.runA1A2Duel}
          importBackupFile={p.importBackupFile}
          labOn={p.labOn}
          onLabToggle={p.onLabToggle}
          hashInput={p.hashInput}
          setHashInput={p.setHashInput}
          reading={p.reading}
          openShare={p.openShare}
          closeReader={p.closeReader}
        />
      )}
      <AppRailActions
        tab={p.tab}
        setMobileToolsOpen={p.setMobileToolsOpen}
        setWriteMode={p.setWriteMode}
        setTab={p.setTab}
        setCiteMsg={p.setCiteMsg}
        incomplete={p.incomplete}
        galleryFace={p.galleryFace}
        browsing={p.browsing}
        refreshLibrary={p.refreshLibrary}
        studioFace={p.studioFace}
        walletUiOff={p.walletUiOff}
        studioAddress={p.studioAddress}
        setStudioAddress={p.setStudioAddress}
        setAuthorInput={p.setAuthorInput}
        deskFace={p.deskFace}
        labOn={p.labOn}
      />
    </nav>
  );
}
