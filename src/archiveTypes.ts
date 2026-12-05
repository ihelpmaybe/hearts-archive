/** Archive library / engagement row types — peeled from archive.ts */
import type { Hash } from "viem";
import type { DocType } from "./protocol";

export type ArchiveEntry = {
  hash: Hash;
  from: string;
  timeStamp: number;
  title: string;
  mimeType: string;
  type?: DocType;
  tags: string[];
  note?: string;
  summary?: string;
  sha256?: string;
  encoding?: string;
  replaces?: string;
  chunkCount: number;
  kind?: string;
  cw?: boolean;
};

export type LikeEntry = {
  hash: Hash;
  from: string;
  timeStamp: number;
  manifest: Hash;
};

/** PLS deposited with a front-page claim for a manifest. */
export type FrontBidEntry = {
  hash: Hash;
  from: string;
  timeStamp: number;
  manifest: Hash;
  valueWei: bigint;
  /** Printed edition day YYYY-MM-DD. Missing = legacy (bid UTC day + 1). */
  forDay?: string;
};
