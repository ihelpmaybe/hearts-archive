/** Tip / like / A1 / backup / desk duel — peeled from App. */
import { pulsechain } from "wagmi/chains";
import { erc20Abi, parseEther, parseUnits, type Hash } from "viem";
import {
  DUEL_A,
  DUEL_B,
  DUEL_C,
  DUEL_D,
  buildDuelRounds,
  makeDuelStory,
  mergeDuelDayBids,
  storiesForDuelDay,
} from "./deskDuel";
import { LAB_FROM } from "./uiBits";
import {
  CUSTOM_TIP_ID,
  TIP_PRESETS,
  isAddressLike,
  rememberTipToken,
} from "./tipTokens";
import {
  dedupeBySha256,
  dedupeFrontBids,
  dedupeLikes,
  hasLiked,
  listSinkBundle,
  type ArchiveEntry,
  type FrontBidEntry,
  type LikeEntry,
} from "./archive";
import { upsertCatalog } from "./catalog";
import { upsertCachedLikes } from "./likesCache";
import {
  formatCitation,
  sendFrontBid,
  sendLike,
  sha256Hex,
  shareUrl,
} from "./protocol";
import { putCachedDoc } from "./cache";
import { listShelf, mergeShelfAndRemote, pinToShelf } from "./shelf";
import {
  applyLocalBackup,
  buildLocalBackup,
  downloadBackupJson,
} from "./shelfBackup";
import { shareStoryLink } from "./shareStory";
import { minA1Wei } from "./FrontBidBar";
import { formatPls } from "./frontPage";
import {
  isOpenPrintedDay,
  OPEN_HORIZON_DAYS,
  shiftUtcDay,
  utcTodayKey,
} from "./editions";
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

export async function copyCite(h: MoneyHost) {
  if (!h.doc) return;
  const text = formatCitation({
    title: h.doc.title,
    from: h.doc.from,
    postedAt: h.doc.postedAt,
    manifestHash: h.doc.manifestHash,
    sha256: h.doc.sha256,
  });
  await navigator.clipboard.writeText(text);
  h.setCiteMsg("Citation copied");
}

export async function copyLink(h: MoneyHost) {
  if (!h.doc) return;
  try {
    const result = await shareStoryLink({
      url: shareUrl(h.doc.manifestHash),
      title: h.doc.title || "Heart’s Archive",
    });
    h.setCiteMsg(result === "shared" ? "Shared" : "Link copied");
  } catch {
    /* cancelled */
  }
}

export async function tipAuthor(h: MoneyHost) {
  if (h.readOnlyFace) {
    h.setTipError("Gallery is read-only — scan the tip QR or use Press/Studio.");
    return;
  }
  if (!h.doc?.from || !h.walletClient || !h.publicClient || !h.address) return;
  if (h.wrongChain) {
    h.setTipError("Wrong network — hit Switch to Pulse.");
    return;
  }
  h.setTipping(true);
  h.setTipError(null);
  h.setTipOk(null);
  try {
    const tipTo =
      h.doc.tipWallet && isAddressLike(h.doc.tipWallet)
        ? (h.doc.tipWallet as `0x${string}`)
        : (h.doc.from as `0x${string}`);
    const to = tipTo;
    const preset = TIP_PRESETS.find((t) => t.id === h.tipTokenId);

    if (h.tipTokenId === "PLS" || (preset && !preset.address)) {
      const value = parseEther(h.tipAmount || "0");
      if (value <= 0n) throw new Error("Enter an amount");
      const hash = h.studioFace
        ? await h.walletClient.sendTransaction({
            account: h.address,
            chain: pulsechain,
            to,
            value,
          })
        : await h.sendTransactionAsync({
            to,
            value,
            chainId: pulsechain.id,
          });
      const receipt = await h.publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Tip reverted");
      h.setTipOk(`Sent ${h.tipAmount} PLS`);
      h.setCiteMsg(`Sent ${h.tipAmount} PLS`);
      return;
    }

    let tokenAddr: `0x${string}`;
    let decimals = preset?.decimals ?? 18;
    let symbol = preset?.symbol || "token";

    if (h.tipTokenId === CUSTOM_TIP_ID) {
      if (!isAddressLike(h.tipCustom)) {
        throw new Error("Paste a token contract 0x…");
      }
      tokenAddr = h.tipCustom.trim() as `0x${string}`;
      try {
        decimals = Number(
          await h.publicClient.readContract({
            address: tokenAddr,
            abi: erc20Abi,
            functionName: "decimals",
          }),
        );
        symbol = (await h.publicClient.readContract({
          address: tokenAddr,
          abi: erc20Abi,
          functionName: "symbol",
        })) as string;
      } catch {
        decimals = 18;
      }
    } else if (preset?.address) {
      tokenAddr = preset.address;
    } else {
      throw new Error("Pick a token");
    }

    const value = parseUnits(h.tipAmount || "0", decimals);
    if (value <= 0n) throw new Error("Enter an amount");
    const hash = await h.walletClient.writeContract({
      address: tokenAddr,
      abi: erc20Abi,
      functionName: "transfer",
      args: [to, value],
      account: h.address,
      chain: pulsechain,
    });
    const receipt = await h.publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error("Tip reverted");
    h.setRecentTips(rememberTipToken(tokenAddr));
    h.setTipOk(`Sent ${h.tipAmount} ${symbol}`);
    h.setCiteMsg(`Sent ${h.tipAmount} ${symbol}`);
  } catch (e) {
    h.setTipError(e instanceof Error ? e.message : String(e));
  } finally {
    h.setTipping(false);
  }
}

export async function refreshLikesOnly(h: MoneyHost) {
  h.setLikesRefreshing(true);
  h.setBrowseError(null);
  try {
    const known = new Set(h.likes.map((l) => l.hash.toLowerCase()));
    const bundle = await listSinkBundle({
      onlyArchiveKind: false,
      maxItems: 100,
      knownHashes: known,
      stopAfterKnown: 5,
    });
    h.setLikes((prev) => dedupeLikes([...prev, ...bundle.likes]));
    h.setFronts((prev) => dedupeFrontBids([...prev, ...bundle.fronts]));
    void upsertCachedLikes(bundle.likes);
  } catch (e) {
    const offline =
      typeof navigator !== "undefined" && navigator.onLine === false;
    h.setBrowseError(
      offline
        ? "Offline — likes stay on what you already cached."
        : e instanceof Error
          ? e.message
          : String(e),
    );
  } finally {
    h.setLikesRefreshing(false);
  }
}

export async function exportBackup(h: MoneyHost) {
  try {
    const backup = await buildLocalBackup();
    downloadBackupJson(backup);
    const msg = `Exported ${backup.shelf.length} shelf · ${backup.catalog.length} catalog`;
    h.setBackupMsg(msg);
    h.setCiteMsg(msg);
  } catch (e) {
    h.setBackupMsg(e instanceof Error ? e.message : String(e));
  }
}

export async function importBackupFile(h: MoneyHost, file: File) {
  try {
    const raw = JSON.parse(await file.text()) as unknown;
    const n = await applyLocalBackup(raw);
    await h.loadLocalLibrary();
    const msg = `Imported ${n.shelf} shelf · ${n.catalog} catalog`;
    h.setBackupMsg(msg);
    h.setCiteMsg(msg);
  } catch (e) {
    h.setBackupMsg(e instanceof Error ? e.message : String(e));
  }
}

export async function buyFrontPage(h: MoneyHost) {
  if (!h.doc) return;
  if (h.readOnlyFace) {
    h.setFrontError("Gallery is read-only — A1 needs Press or Studio.");
    return;
  }
  const localBid = h.walletUiOff || !h.walletClient || !h.publicClient || !h.address;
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

export async function runA1A2Duel(h: MoneyHost) {
  const forDay = isOpenPrintedDay(h.bidForDay)
    ? h.bidForDay
    : shiftUtcDay(utcTodayKey(), 1);
  h.setBidForDay(forDay);
  h.setEditionDay(forDay);
  h.setFrontError(null);

  let stories = storiesForDuelDay(h.libraryCards, h.fronts, forDay);

  while (stories.length < 4) {
    const n = stories.length;
    const from = [DUEL_A, DUEL_B, DUEL_C, DUEL_D][n] || DUEL_D;
    const seed = await makeDuelStory(
      from,
      `Duel ${String.fromCharCode(65 + n)} — sim slot`,
      `Bidder ${n + 1} story`,
      `Desk duel filler ${n + 1} for A1–A3/B ranking (Press parity).`,
      sha256Hex,
    );
    if (
      stories.some(
        (x) => x.hash.toLowerCase() === seed.shelfRow.hash.toLowerCase(),
      )
    ) {
      break;
    }
    pinToShelf(seed.shelfRow);
    await upsertCatalog([seed.shelfRow]);
    await putCachedDoc({
      hash: seed.shelfRow.hash,
      mimeType: seed.shelfRow.mimeType,
      title: seed.shelfRow.title,
      tags: seed.shelfRow.tags,
      summary: seed.shelfRow.summary,
      type: "text",
      sha256: seed.shelfRow.sha256,
      encoding: "raw",
      cw: false,
      from: seed.shelfRow.from,
      postedAt: seed.shelfRow.timeStamp,
      chunkCount: 1,
      bytes: seed.bytes.buffer.slice(
        seed.bytes.byteOffset,
        seed.bytes.byteOffset + seed.bytes.byteLength,
      ) as ArrayBuffer,
      savedAt: Date.now(),
    });
    stories = [...stories, seed.shelfRow];
  }
  h.setEntries((prev) =>
    dedupeBySha256(mergeShelfAndRemote(listShelf(), prev)),
  );

  try {
    const rounds = buildDuelRounds(stories, forDay);
    h.setFronts((prev) => mergeDuelDayBids(prev, rounds.r1, forDay));
    h.setFrontOk(rounds.statusR1);
    await new Promise((r) => window.setTimeout(r, 800));
    h.setFronts((prev) =>
      mergeDuelDayBids(prev, [rounds.r2Extra, ...rounds.r1], forDay),
    );
    const ok = rounds.verifyR2Labels[0] === stories[0]!.hash.toLowerCase();
    h.setFrontOk(
      ok
        ? rounds.statusR2
        : `Duel R2 layout mismatch — Press parity check failed`,
    );
    if (!ok) h.setFrontError("Desk duel did not match Press A1 cascade");
  } catch (e) {
    h.setFrontError(e instanceof Error ? e.message : String(e));
  }
  h.setTab("library");
  h.closeReader();
}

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

export function moneyHostFrom(partial: MoneyHost): MoneyHost {
  return partial;
}
