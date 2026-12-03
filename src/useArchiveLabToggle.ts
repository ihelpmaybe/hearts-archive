import { useCallback, type Dispatch, type SetStateAction } from "react";
import {
  dedupeBySha256,
  dedupeFrontBids,
  dedupeLikes,
  frontBidPrintedDay,
  type ArchiveEntry,
  type FrontBidEntry,
  type LikeEntry,
} from "./archive";
import { loadLabSeed } from "./labSeed";
import { setLabMode } from "./labMode";
import { mergeShelfAndRemote } from "./shelf";

export function useArchiveLabToggle(
  setLabOn: (on: boolean) => void,
  setLabNote: (note: string | undefined) => void,
  setLikes: Dispatch<SetStateAction<LikeEntry[]>>,
  setFronts: Dispatch<SetStateAction<FrontBidEntry[]>>,
  setEntries: Dispatch<SetStateAction<ArchiveEntry[]>>,
) {
  return useCallback((on: boolean) => {
    setLabMode(on);
    setLabOn(on);
    if (!on) setLabNote(undefined);
    else {
      void loadLabSeed().then((seed) => {
        if (!seed) return;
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
      });
    }
  }, [setLabOn, setLabNote, setLikes, setFronts, setEntries]);
}