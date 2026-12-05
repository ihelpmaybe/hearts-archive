import type { Hash } from "viem";
import { LAB_FROM } from "./uiBits";
import { dedupeLikes, hasLiked } from "./archive";
import { upsertCachedLikes } from "./likesCache";
import { sendLike, sha256Hex } from "./protocol";
import type { MoneyHost } from "./archiveMoneyHost";

export async function likeDoc(h: MoneyHost) {
  if (!h.doc) return;
  if (h.readOnlyFace) {
    h.setLikeError("Gallery is read-only — likes need Press or Studio.");
    return;
  }
  const localTest = h.walletUiOff || !h.walletClient || !h.address;
  const likeFrom = localTest ? LAB_FROM : h.address!.toLowerCase();
  if (!localTest && h.wrongChain) {
    h.setLikeError("Wrong network — hit Switch to Pulse.");
    return;
  }
  if (hasLiked(h.likes, h.doc.manifestHash, likeFrom)) {
    h.setLikeError(
      localTest ? "Already liked (local test)" : "Already liked from this wallet",
    );
    return;
  }
  h.setLiking(true);
  h.setLikeError(null);
  try {
    if (localTest) {
      const salt = new TextEncoder().encode(
        `${h.doc.manifestHash}:${likeFrom}:${Date.now()}`,
      );
      const digest = await sha256Hex(salt);
      const row = {
        hash: (`0x${digest}`) as Hash,
        from: likeFrom,
        timeStamp: Math.floor(Date.now() / 1000),
        manifest: h.doc.manifestHash.toLowerCase() as Hash,
      };
      h.setLikes((prev) => dedupeLikes([row, ...prev]));
      void upsertCachedLikes([row]);
      h.setLikeOk("Liked (local test)");
      h.setCiteMsg("Liked (local test)");
      return;
    }
    if (!h.walletClient || !h.publicClient || !h.address) return;
    const txHash = await sendLike({
      walletClient: h.walletClient,
      publicClient: h.publicClient,
      account: h.address,
      manifestHash: h.doc.manifestHash,
    });
    const row = {
      hash: txHash,
      from: h.address.toLowerCase(),
      timeStamp: Math.floor(Date.now() / 1000),
      manifest: h.doc.manifestHash.toLowerCase() as Hash,
    };
    h.setLikes((prev) => dedupeLikes([row, ...prev]));
    void upsertCachedLikes([row]);
    h.setLikeOk("Signed off — like confirmed on-chain");
    h.setCiteMsg("Like confirmed");
  } catch (e) {
    h.setLikeError(e instanceof Error ? e.message : String(e));
    h.setLikeOk(null);
  } finally {
    h.setLiking(false);
  }
}
