/** Theme boot + local fronts + open-day freshness — peeled from App. */
import { useEffect } from "react";
import type { FrontBidEntry } from "./archive";
import { isOpenPrintedDay, shiftUtcDay, utcTodayKey } from "./editions";
import { saveLocalFronts } from "./frontsLocal";
import { loadAndApplyTheme } from "./theme";

export function useArchivePersistEffects(
  fronts: FrontBidEntry[],
  bidForDay: string,
  setBidForDay: (d: string) => void,
) {
  useEffect(() => {
    void loadAndApplyTheme().catch(() => {
      /* Venus CSS defaults still apply */
    });
  }, []);

  useEffect(() => {
    saveLocalFronts(fronts);
  }, [fronts]);

  useEffect(() => {
    if (!isOpenPrintedDay(bidForDay)) {
      setBidForDay(shiftUtcDay(utcTodayKey(), 1));
    }
  }, [bidForDay, setBidForDay]);
}
