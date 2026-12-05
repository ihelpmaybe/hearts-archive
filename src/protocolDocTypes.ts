import type { Hash } from "viem";

export type DocType =
  | "pdf"
  | "text"
  | "image"
  | "video"
  | "audio"
  | "json"
  | "html"
  | "other";

export type ManifestPayload = {
  mimeType: string;
  chunkHashes: Hash[];
  title?: string;
  tags?: string[];
  note?: string;
  summary?: string;
  kind?: "pulse-archive";
  app?: string;
  appVersion?: string;
  type?: DocType;
  sha256?: string;
  encoding?: "gzip" | "raw";
  replaces?: Hash;
  lang?: string;
  license?: string;
  cw?: boolean;
  telegram?: string;
  twitter?: string;
  tipPrefs?: string;
  tipWallet?: string;
  originalBytes?: number;
  storedBytes?: number;
};

export type DocMeta = ManifestPayload & {
  chunkHashes: Hash[];
  mimeType: string;
};

export type PreparedPublish = {
  mimeType: string;
  type: DocType;
  originalBytes: number;
  storedBytes: number;
  encoding: "gzip" | "raw";
  sha256: string;
  parts: Uint8Array[];
  savedPct: number;
};

export type ChunkProgress = {
  index: number;
  total: number;
  status: "pending" | "signing" | "confirming" | "done" | "error";
  hash?: Hash;
  error?: string;
};

export type PublishMetaInput = {
  title?: string;
  tags?: string[];
  note?: string;
  summary?: string;
  lang?: string;
  license?: string;
  replaces?: string;
  cw?: boolean;
  type?: DocType;
  telegram?: string;
  twitter?: string;
  tipPrefs?: string;
  tipWallet?: string;
};
