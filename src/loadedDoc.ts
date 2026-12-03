import type { Hash } from "viem";
import type { DocType } from "./protocol";

export type LoadedDoc = {
  mimeType: string;
  title?: string;
  tags?: string[];
  note?: string;
  summary?: string;
  type?: DocType;
  sha256?: string;
  encoding?: string;
  replaces?: string;
  cw?: boolean;
  telegram?: string;
  twitter?: string;
  tipPrefs?: string;
  tipWallet?: string;
  objectUrl: string;
  size: number;
  chunkCount: number;
  manifestHash: Hash;
  from?: string;
  postedAt?: number;
};
