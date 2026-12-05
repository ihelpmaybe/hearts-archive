/** Read document + cite helpers — peeled from protocolPublish. */
import { type Hash, type PublicClient } from "viem";
import { SCAN_TX } from "./protocolConsts";
import {
  decodeChunkTxInput,
  gzipDecompress,
  sha256Hex,
} from "./protocolCodec";
import { tryParseManifest } from "./protocolParse";
import { shareUrl } from "./protocolShare";
import type { DocMeta } from "./protocolDocTypes";

export async function readDocument(
  publicClient: PublicClient,
  manifestHash: Hash,
): Promise<{
  meta: DocMeta;
  bytes: Uint8Array;
  from?: string;
  blockNumber?: bigint;
}> {
  const tx = await publicClient.getTransaction({ hash: manifestHash });
  if (!tx.input || tx.input === "0x") {
    throw new Error("No calldata on that transaction");
  }
  const manifest = tryParseManifest(tx.input);
  if (!manifest) {
    throw new Error("That tx is not a document manifest");
  }

  const pieces: Uint8Array[] = [];
  let total = 0;
  for (const h of manifest.chunkHashes) {
    const cTx = await publicClient.getTransaction({ hash: h as Hash });
    if (!cTx.input || cTx.input === "0x") {
      throw new Error(`Empty chunk tx ${h}`);
    }
    const bytes = decodeChunkTxInput(cTx.input);
    pieces.push(bytes);
    total += bytes.length;
  }

  let out = new Uint8Array(total);
  let offset = 0;
  for (const p of pieces) {
    out.set(p, offset);
    offset += p.length;
  }

  if (manifest.encoding === "gzip") {
    out = new Uint8Array(await gzipDecompress(out));
  }

  if (manifest.sha256) {
    const got = await sha256Hex(out);
    if (got !== manifest.sha256.toLowerCase()) {
      throw new Error(
        `SHA-256 mismatch (got ${got.slice(0, 12)}… want ${manifest.sha256.slice(0, 12)}…)`,
      );
    }
  }

  return {
    meta: {
      ...manifest,
      chunkHashes: manifest.chunkHashes as Hash[],
      mimeType: manifest.mimeType,
    },
    bytes: out,
    from: (tx.from || "").toLowerCase(),
    blockNumber: tx.blockNumber ?? undefined,
  };
}

export function makeObjectUrl(bytes: Uint8Array, mimeType: string): string {
  const copy = new Uint8Array(bytes);
  return URL.createObjectURL(new Blob([copy], { type: mimeType }));
}

export function formatCitation(opts: {
  title?: string;
  from?: string;
  postedAt?: number;
  manifestHash: Hash;
  sha256?: string;
}): string {
  const when = opts.postedAt
    ? new Date(opts.postedAt * 1000).toISOString()
    : "unknown-date";
  const title = opts.title?.trim() || "(untitled)";
  const author = opts.from || "unknown";
  const url = shareUrl(opts.manifestHash);
  const lines = [
    `${title}`,
    `Author: ${author}`,
    `Posted: ${when}`,
    `PulseChain manifest: ${opts.manifestHash}`,
    `Explorer: ${SCAN_TX(opts.manifestHash)}`,
    `Open: ${url}`,
  ];
  if (opts.sha256) lines.push(`SHA-256: ${opts.sha256}`);
  return lines.join("\n");
}
