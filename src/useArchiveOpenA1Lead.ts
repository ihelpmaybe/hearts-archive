import { useEffect, type Dispatch, type SetStateAction } from "react";
import type { Hash } from "viem";
import {
  dedupeFrontBids,
  type ArchiveEntry,
  type FrontBidEntry,
} from "./archive";
import {
  bidsForPrintedDay,
  editionCursor,
  isOpenEdition,
  shiftUtcDay,
  utcDayKey,
  type EditionView,
} from "./editions";
import { LAB_FROM } from "./uiBits";

/** Sole local-test publisher gets floor A1 when Open edition has no bids. */
export function useArchiveOpenA1Lead(opts: {
  editionDay: EditionView;
  entries: ArchiveEntry[];
  fronts: FrontBidEntry[];
  setFronts: Dispatch<SetStateAction<FrontBidEntry[]>>;
}) {
  const { editionDay, entries, fronts, setFronts } = opts;
  useEffect(() => {
    if (!isOpenEdition(editionDay)) return;
    const printed = editionCursor(editionDay);
    if (bidsForPrintedDay(fronts, printed).length > 0) return;
    const fileDay = shiftUtcDay(printed, -1);
    const mine = entries.filter(
      (e) =>
        (e.from || "").toLowerCase() === LAB_FROM &&
        utcDayKey(e.timeStamp) === fileDay,
    );
    if (!mine.length) return;
    const story = [...mine].sort(
      (a, b) => (b.timeStamp || 0) - (a.timeStamp || 0),
    )[0]!;
    const now = Math.floor(Date.now() / 1000);
    setFronts((prev) => {
      if (bidsForPrintedDay(prev, printed).length > 0) return prev;
      return dedupeFrontBids([
        {
          hash: (story.hash.slice(0, 65) + "b") as Hash,
          from: LAB_FROM,
          timeStamp: now,
          manifest: story.hash,
          valueWei: 25n * 10n ** 18n,
          forDay: printed,
        },
        ...prev,
      ]);
    });
  }, [editionDay, entries, fronts, setFronts]);
}