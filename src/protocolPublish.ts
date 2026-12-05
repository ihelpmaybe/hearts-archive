/** Chain publishPrepared — peels re-export estimate/read/cite. */
import {
  type Hash,
  type Hex,
  type PublicClient,
  type WalletClient,
  zeroAddress,
} from "viem";
import { ARCHIVE_SINK } from "./protocolConsts";
import { bytesToHex, utf8ToHex } from "./protocolCodec";
import type {
  ChunkProgress,
  PreparedPublish,
  PublishMetaInput,
} from "./protocolDocTypes";
import { buildManifest } from "./protocolManifest";

export type { PublishMetaInput } from "./protocolDocTypes";
export {
  buildManifest,
  estimatePublishCostLocal,
} from "./protocolManifest";
export {
  readDocument,
  makeObjectUrl,
  formatCitation,
} from "./protocolRead";

export async function publishPrepared(opts: {
  prepared: PreparedPublish;
  meta: PublishMetaInput;
  walletClient: WalletClient;
  publicClient: PublicClient;
  account: `0x${string}`;
  prior?: ChunkProgress[];
  onProgress?: (chunks: ChunkProgress[]) => void;
}): Promise<{
  manifestHash: Hash;
  chunkHashes: Hash[];
  mimeType: string;
  sha256: string;
  progress: ChunkProgress[];
}> {
  const {
    prepared,
    meta,
    walletClient,
    publicClient,
    account,
    prior,
    onProgress,
  } = opts;

  const progress: ChunkProgress[] =
    prior && prior.length === prepared.parts.length
      ? prior.map((p) => ({ ...p }))
      : prepared.parts.map((_, index) => ({
          index,
          total: prepared.parts.length,
          status: "pending" as const,
        }));
  const bump = () => onProgress?.(progress.map((p) => ({ ...p })));

  const chunkHashes: Hash[] = [];

  for (let i = 0; i < prepared.parts.length; i++) {
    if (progress[i].status === "done" && progress[i].hash) {
      chunkHashes.push(progress[i].hash!);
      continue;
    }
    progress[i].status = "signing";
    progress[i].error = undefined;
    bump();
    const data = `0x${bytesToHex(prepared.parts[i])}` as Hex;
    try {
      const hash = await walletClient.sendTransaction({
        account,
        chain: walletClient.chain,
        to: zeroAddress,
        value: 0n,
        data,
      });
      progress[i].hash = hash;
      progress[i].status = "confirming";
      bump();
      const receipt = await publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") {
        throw new Error(`Chunk ${i + 1} reverted`);
      }
      chunkHashes.push(hash);
      progress[i].status = "done";
      bump();
    } catch (e) {
      progress[i].status = "error";
      progress[i].error = e instanceof Error ? e.message : String(e);
      bump();
      throw e;
    }
  }

  const manifest = buildManifest({ prepared, meta, chunkHashes });
  const manifestData = utf8ToHex(JSON.stringify(manifest));
  const manifestHash = await walletClient.sendTransaction({
    account,
    chain: walletClient.chain,
    to: ARCHIVE_SINK,
    value: 0n,
    data: manifestData,
  });
  const receipt = await publicClient.waitForTransactionReceipt({
    hash: manifestHash,
  });
  if (receipt.status !== "success") {
    throw new Error("Manifest transaction reverted");
  }

  return {
    manifestHash,
    chunkHashes,
    mimeType: prepared.mimeType,
    sha256: prepared.sha256,
    progress,
  };
}
