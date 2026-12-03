import { useEffect, type Dispatch, type SetStateAction } from "react";
import type { Hash } from "viem";
import {
  dedupeBySha256,
  dedupeFrontBids,
  dedupeLikes,
  frontBidPrintedDay,
  type ArchiveEntry,
  type FrontBidEntry,
  type LikeEntry,
} from "./archive";
import { bidsForPrintedDay, shiftUtcDay, utcTodayKey } from "./editions";
import { listCatalog } from "./catalog";
import { loadLocalCatalog } from "./catalogLocal";
import { listCachedLikes, upsertCachedLikes } from "./likesCache";
import { loadLabSeed } from "./labSeed";
import { isLabMode } from "./labMode";
import {
  buildPublishGuide,
  isPublishGuideEntry,
  publishGuideHashForDay,
} from "./howToGuide";
import { loadLocalFronts } from "./frontsLocal";
import { listShelf, mergeShelfAndRemote, unpinFromShelf } from "./shelf";
import { isRetiredFront, RETIRED_LAB_SERIES } from "./retiredFront";
import { parseRouteHash } from "./protocol";
import type { EditionView } from "./editions";

export function useArchiveBoot(opts: {
  loadLocalLibrary: () => Promise<void>;
  refreshRecentLocal: () => Promise<void>;
  setLikes: Dispatch<SetStateAction<LikeEntry[]>>;
  setFronts: Dispatch<SetStateAction<FrontBidEntry[]>>;
  setEntries: Dispatch<SetStateAction<ArchiveEntry[]>>;
  setLabNote: (note: string | undefined) => void;
  setEditionDay: (day: EditionView) => void;
  setPaperPage: (page: string) => void;
  setTab: (tab: "library" | "post") => void;
}) {
  const {
    loadLocalLibrary,
    refreshRecentLocal,
    setLikes,
    setFronts,
    setEntries,
    setLabNote,
    setEditionDay,
    setPaperPage,
    setTab,
  } = opts;

  useEffect(() => {
    void (async () => {
      const cachedLikes = await listCachedLikes();
      if (cachedLikes.length) {
        setLikes((prev) => dedupeLikes([...cachedLikes, ...prev]));
      }
      for (const h of RETIRED_LAB_SERIES) {
        try {
          unpinFromShelf(h as Hash);
        } catch {
          /* */
        }
      }
      setFronts((prev) =>
        dedupeFrontBids(
          [...loadLocalFronts(), ...prev].filter((b) => !isRetiredFront(b)),
        ),
      );
      if (isLabMode()) {
        const seed = await loadLabSeed();
        if (seed) {
          setLabNote(seed.meta.note);
          setLikes((prev) => dedupeLikes([...seed.likes, ...prev]));
          setFronts((prev) => {
            const claimed = new Set(prev.map((b) => frontBidPrintedDay(b)));
            const extra = seed.fronts.filter(
              (f) => !claimed.has(frontBidPrintedDay(f)),
            );
            return dedupeFrontBids([...prev, ...extra]);
          });
          setEntries((prev) =>
            dedupeBySha256(mergeShelfAndRemote(seed.entries, prev)),
          );
          if (seed.likes?.length) void upsertCachedLikes(seed.likes);
        }
      }
      await loadLocalLibrary();
      try {
        const openDay = shiftUtcDay(utcTodayKey(), 1);
        const guideHash = await publishGuideHashForDay(openDay);
        const openBids = bidsForPrintedDay(loadLocalFronts(), openDay);
        const [staticCat, idbCat] = await Promise.all([
          loadLocalCatalog(),
          listCatalog(),
        ]);
        const known = dedupeBySha256(
          mergeShelfAndRemote(
            mergeShelfAndRemote(listShelf(), staticCat),
            idbCat,
          ),
        );
        const byHash = new Map(
          known.map((e) => [e.hash.toLowerCase(), e] as const),
        );
        const isGuideBid = (b: (typeof openBids)[number]) => {
          if (b.manifest.toLowerCase() === guideHash.toLowerCase()) return true;
          const ent = byHash.get(b.manifest.toLowerCase());
          return !!ent && isPublishGuideEntry(ent);
        };
        const hasRealOpenStory = openBids.some((b) => !isGuideBid(b));
        const deep = parseRouteHash(window.location.hash);
        if (!hasRealOpenStory) {
          const guide = await buildPublishGuide(openDay);
          setEntries((prev) =>
            dedupeBySha256(mergeShelfAndRemote([guide.entry], prev)),
          );
          setFronts((prev) => {
            const withoutGuide = prev.filter((b) => {
              if (frontBidPrintedDay(b) !== openDay) return true;
              return !isGuideBid(b);
            });
            const real = bidsForPrintedDay(withoutGuide, openDay);
            if (real.length > 0) return withoutGuide;
            return dedupeFrontBids([guide.front, ...withoutGuide]);
          });
          if (!deep) {
            setEditionDay(openDay);
            setPaperPage("A");
            setTab("library");
          }
        } else if (!deep) {
          setEditionDay(openDay);
          setPaperPage("A");
        }
      } catch (e) {
        console.warn("publish guide failed", e);
      }
      await refreshRecentLocal();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}