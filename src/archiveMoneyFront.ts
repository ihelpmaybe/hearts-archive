import { parseEther, type Hash } from "viem";
import { LAB_FROM } from "./uiBits";
import { dedupeFrontBids, type FrontBidEntry } from "./archive";
import { sendFrontBid, sha256Hex } from "./protocol";
import { minA1Wei } from "./FrontBidBar";
import { formatPls } from "./frontPage";
import { isOpenPrintedDay, OPEN_HORIZON_DAYS } from "./editions";
import type { MoneyHost } from "./archiveMoneyHost";

export async function buyFrontPage(h: MoneyHost) {
  if (!h.doc) return;
  if (h.readOnlyFace) {
    h.setFrontError("Gallery is read-only — A1 needs Press or Studio.");
    return;
  }
  const localBid =
    h.walletUiOff || !h.walletClient || !h.publicClient || !h.address;
  if (!localBid && h.wrongChain) {
    h.setFrontError("Wrong network — wallet chip → Switch to Pulse.");
    return;
  }
  let valueWei: bigint;
  try {
    valueWei = parseEther(h.frontAmount || "0");
  } catch {
    h.setFrontError("Enter a PLS amount");
    return;
  }
  if (valueWei <= 0n) {
    h.setFrontError("Enter a PLS amount");
    return;
  }
  const need = minA1Wei(h.frontWinner ?? null);
  if (valueWei < need) {
    h.setFrontError(
      h.frontWinner
        ? `Need more than ${formatPls(h.frontWinner.valueWei)} PLS to take A1 (else you stay A2/below)`
        : "Enter a PLS amount",
    );
    return;
  }
  h.setFronting(true);
  h.setFrontError(null);
  h.setFrontOk(null);
  try {
    const forDay = h.bidForDay;
    if (!isOpenPrintedDay(forDay)) {
      throw new Error(
        `A1 only schedules ${OPEN_HORIZON_DAYS} days ahead (Sync tip depth)`,
      );
    }
    let txHash: Hash;
    let from: string;
    if (localBid) {
      const salt = new TextEncoder().encode(
        `front:${h.doc.manifestHash}:${valueWei}:${Date.now()}`,
      );
      const digest = await sha256Hex(salt);
      txHash = (`0x${digest}`) as Hash;
      from = (h.address || LAB_FROM).toLowerCase();
    } else {
      txHash = await sendFrontBid({
        walletClient: h.walletClient!,
        publicClient: h.publicClient!,
        account: h.address!,
        manifestHash: h.doc.manifestHash,
        valueWei,
        forDay,
      });
      from = h.address!.toLowerCase();
    }
    const row: FrontBidEntry = {
      hash: txHash,
      from,
      timeStamp: Math.floor(Date.now() / 1000),
      manifest: h.doc.manifestHash.toLowerCase() as Hash,
      valueWei,
      forDay,
    };
    h.setFronts((prev) => dedupeFrontBids([row, ...prev]));
    const ok = localBid
      ? `Desk bid · ${formatPls(valueWei)} PLS on ${forDay} (local)`
      : `A1 for ${forDay} — ${formatPls(valueWei)} PLS`;
    h.setFrontOk(ok);
    h.setCiteMsg(ok);
    h.setEditionDay(forDay);
    if (
      h.lastManifest &&
      h.doc.manifestHash.toLowerCase() === h.lastManifest.toLowerCase()
    ) {
      h.setLastManifest(null);
    }
  } catch (e) {
    h.setFrontError(e instanceof Error ? e.message : String(e));
    h.setFrontOk(null);
  } finally {
    h.setFronting(false);
  }
}
