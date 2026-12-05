/** Shared host bag for tip / like / A1 / backup / desk duel. */
import type { Hash } from "viem";
import type { ArchiveEntry, FrontBidEntry, LikeEntry } from "./archive";
import type { SeriesCard } from "./series";
import type { LoadedDoc } from "./loadedDoc";

export type MoneyHost = {
  readOnlyFace: boolean;
  walletUiOff: boolean;
  wrongChain: boolean;
  studioFace: boolean;
  deskFace: boolean;
  address?: `0x${string}`;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  walletClient: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  publicClient: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sendTransactionAsync: (args: any) => Promise<Hash>;
  chainId?: number;
  doc: LoadedDoc | null;
  tipAmount: string;
  tipTokenId: string;
  tipCustom: string;
  frontAmount: string;
  bidForDay: string;
  lastManifest: Hash | null;
  likes: LikeEntry[];
  fronts: FrontBidEntry[];
  libraryCards: SeriesCard[];
  frontWinner: FrontBidEntry | null | undefined;
  setTipError: (s: string | null) => void;
  setTipOk: (s: string | null) => void;
  setTipping: (v: boolean) => void;
  setCiteMsg: (s: string | null) => void;
  setRecentTips: (v: `0x${string}`[]) => void;
  setLikes: (fn: (prev: LikeEntry[]) => LikeEntry[]) => void;
  setFronts: (fn: (prev: FrontBidEntry[]) => FrontBidEntry[]) => void;
  setLiking: (v: boolean) => void;
  setLikeError: (s: string | null) => void;
  setLikeOk: (s: string | null) => void;
  setFronting: (v: boolean) => void;
  setFrontError: (s: string | null) => void;
  setFrontOk: (s: string | null) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setEditionDay: (d: any) => void;
  setBidForDay: (d: string) => void;
  setLastManifest: (h: Hash | null) => void;
  setBackupMsg: (s: string | null) => void;
  setBrowseError: (s: string | null) => void;
  setLikesRefreshing: (v: boolean) => void;
  setEntries: (fn: (prev: ArchiveEntry[]) => ArchiveEntry[]) => void;
  setTab: (t: "library" | "post") => void;
  closeReader: () => void;
  loadLocalLibrary: () => Promise<void>;
};
