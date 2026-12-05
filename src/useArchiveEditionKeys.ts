import { useEffect } from "react";
import { createEditionNav } from "./editionNav";
import {
  editionCursor,
  maxOpenEditionDay,
  SYNC_LOOKBACK_DAYS,
  shiftUtcDay,
  utcTodayKey,
  type EditionView,
} from "./editions";

/** Yesterday/today/tomorrow keys + clamp edition cursor. */
export function useArchiveEditionKeys(opts: {
  editionDay: EditionView;
  setEditionDay: (d: EditionView | string) => void;
  setPaperPage: (p: string) => void;
  setBidForDay: (d: string) => void;
}) {
  const { editionDay, setEditionDay, setPaperPage, setBidForDay } = opts;

  const todayKey = utcTodayKey();
  const yesterdayKey = shiftUtcDay(todayKey, -1);
  const tomorrowKey = shiftUtcDay(todayKey, 1);
  const maxOpenKey = maxOpenEditionDay(todayKey);
  const minPastKey = shiftUtcDay(todayKey, -SYNC_LOOKBACK_DAYS);
  const editionCursorKey = editionCursor(editionDay);
  const pastDisplayKey =
    editionCursorKey < todayKey ? editionCursorKey : yesterdayKey;
  const futureDisplayKey =
    editionCursorKey > todayKey ? editionCursorKey : tomorrowKey;

  useEffect(() => {
    const c = editionCursor(editionDay);
    if (c > maxOpenKey) {
      setEditionDay(maxOpenKey);
      setBidForDay(maxOpenKey);
    } else if (c < minPastKey) {
      setEditionDay(minPastKey);
    }
  }, [editionDay, maxOpenKey, minPastKey, setEditionDay, setBidForDay]);

  const { pickEditionDay, stepEditionPast, stepEditionFuture } =
    createEditionNav({
      setEditionDay,
      setPaperPage,
      setBidForDay,
      todayKey,
      editionCursorKey,
      yesterdayKey,
      tomorrowKey,
      minPastKey,
      maxOpenKey,
    });

  return {
    todayKey,
    yesterdayKey,
    tomorrowKey,
    maxOpenKey,
    minPastKey,
    editionCursorKey,
    pastDisplayKey,
    futureDisplayKey,
    pickEditionDay,
    stepEditionPast,
    stepEditionFuture,
  };
}
