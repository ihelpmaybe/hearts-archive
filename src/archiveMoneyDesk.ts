/** Backup + desk A1–A2 duel — peeled from archiveMoney. */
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
import { dedupeBySha256 } from "./archive";
import { upsertCatalog } from "./catalog";
import { sha256Hex } from "./protocol";
import { putCachedDoc } from "./cache";
import { listShelf, mergeShelfAndRemote, pinToShelf } from "./shelf";
import {
  applyLocalBackup,
  buildLocalBackup,
  downloadBackupJson,
} from "./shelfBackup";
import {
  isOpenPrintedDay,
  shiftUtcDay,
  utcTodayKey,
} from "./editions";
import type { MoneyHost } from "./archiveMoneyHost";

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
