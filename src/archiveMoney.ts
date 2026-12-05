/** Tip / like / A1 / cite / sync likes — desk peels re-exported. */
import {
  dedupeFrontBids,
  dedupeLikes,
  listSinkBundle,
} from "./archive";
import { upsertCachedLikes } from "./likesCache";
import { formatCitation, shareUrl } from "./protocol";
import { shareStoryLink } from "./shareStory";
import type { MoneyHost } from "./archiveMoneyHost";

export type { MoneyHost } from "./archiveMoneyHost";
export { tipAuthor } from "./archiveMoneyTip";
export { likeDoc } from "./archiveMoneyLike";
export { buyFrontPage } from "./archiveMoneyFront";
export {
  exportBackup,
  importBackupFile,
  runA1A2Duel,
} from "./archiveMoneyDesk";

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

export function moneyHostFrom(partial: MoneyHost): MoneyHost {
  return partial;
}
