/** ArchiveShell rail / mobile / uiValue assembly — peeled from App. */
import type { Hash } from "viem";
import type { ArchiveShellProps } from "./ArchiveShell";
import { buildArchiveAppUiValue } from "./archiveAppShellUi";
import {
  buildArchiveAppMobileTab,
  buildArchiveAppRail,
} from "./archiveAppShellRail";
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
import type { buildArchiveUiProviderBag } from "./archiveUiProviderBag";

type ShellRail = ArchiveShellProps["rail"];
type ShellMobile = ArchiveShellProps["mobileTab"];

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
  openShare: (h: Hash) => Promise<void>;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => Promise<void>;
  onLabToggle: (on: boolean) => void;
  previewLocalPost: () => void;
  resetCompose: () => void;
  clickPublish: () => void;
  runPublish: (resume: boolean) => Promise<void>;
  copyCite: () => Promise<void>;
  copyLink: () => Promise<void>;
  tipAuthor: () => Promise<void>;
  refreshLikesOnly: () => Promise<void>;
  exportBackup: () => Promise<void>;
  importBackupFile: (f: File) => Promise<void>;
  buyFrontPage: () => Promise<void>;
  runA1A2Duel: () => Promise<void>;
  likeDoc: () => Promise<void>;
};

export function buildArchiveAppShellProps(b: Bags): {
  uiValue: ArchiveUi;
  rail: ShellRail;
  mobileTab: ShellMobile;
} {
  return {
    uiValue: buildArchiveAppUiValue(b),
    rail: buildArchiveAppRail(b),
    mobileTab: buildArchiveAppMobileTab(b),
  };
}
