import type { DatePreset, SearchScope, SearchSort } from "./search";
import { AppRailSearchFilters } from "./AppRailSearchFilters";
import { AppRailSearchTools } from "./AppRailSearchTools";

export type AppRailSearchProps = {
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
};

/** Library Search & tools drawer — peeled from AppRail. */
export function AppRailSearch(p: AppRailSearchProps) {
  return (
    <details
      className="filters-drawer filters-drawer--rail"
      open={p.mobileToolsOpen}
      onToggle={(e) => {
        p.setMobileToolsOpen(e.currentTarget.open);
      }}
    >
      <summary>Search &amp; tools</summary>
      <div className="filters-body">
        <AppRailSearchFilters {...p} />
        <AppRailSearchTools {...p} />
      </div>
    </details>
  );
}
