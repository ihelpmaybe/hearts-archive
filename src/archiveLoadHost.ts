import type { Hash } from "viem";
import type { ArchiveEntry, FrontBidEntry, LikeEntry } from "./archive";
import type { LoadedDoc } from "./loadedDoc";

export type LoadHost = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  publicClient: any;
  archiveOnly: boolean;
  authorInput: string;
  likes: LikeEntry[];
  fronts: FrontBidEntry[];
  refreshRecentLocal: () => void | Promise<void>;
  openHashRef: { current: string | null };
  entriesRef: { current: ArchiveEntry[] };
  loadRef: {
    current: (h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>;
  };
  refreshLibraryRef: {
    current: ((opts?: { mode?: "manual" | "publish" }) => Promise<void>) | null;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setDoc: (
    v: LoadedDoc | null | ((prev: LoadedDoc | null) => LoadedDoc | null),
  ) => void;
  setLoadSource: (s: string | null) => void;
  setHashInput: (s: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setEntries: (fn: any) => void;
  setTab: (t: "library" | "post") => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setReadError: (v: any) => void;
  setCiteMsg: (s: string | null) => void;
  setLikeOk: (s: string | null) => void;
  setTipOk: (s: string | null) => void;
  setTipError: (s: string | null) => void;
  setReading: (v: boolean) => void;
  setBrowsing: (v: boolean) => void;
  setBrowseError: (s: string | null) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setLikes: (fn: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setFronts: (fn: any) => void;
};
