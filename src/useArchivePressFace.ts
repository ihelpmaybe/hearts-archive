import { useMemo } from "react";
import { groupInsideByLetter, type PressLayout } from "./frontPage";

/** Broadsheet page face derived from press layout + open/final mode. */
export function useArchivePressFace(
  press: PressLayout,
  editionOpen: boolean,
  paperPage: string,
) {
  return useMemo(() => {
    const a2Slot = press.aFace?.[1] || null;
    const a3Slot = press.aFace?.[2] || null;
    // Open paper: only bid-backed inside makes a B/C page (unbid fillers ≠ a page).
    // Final: full ranked inside.
    const faceInside = (press.inside || []).filter((s) =>
      editionOpen ? !!s.bid : true,
    );
    const insideBands = groupInsideByLetter(faceInside).filter(
      (b) => b.slots.length > 0,
    );
    const hasSectionA = !!(press.lead || a2Slot || a3Slot);
    const sectionPages = [
      ...(hasSectionA ? ["A"] : []),
      ...insideBands.map((b) => b.letter),
    ];
    const activePage = sectionPages.includes(paperPage)
      ? paperPage
      : sectionPages[0] || "A";
    const activeInside = insideBands.find((b) => b.letter === activePage);
    return {
      a2Slot,
      a3Slot,
      insideBands,
      hasSectionA,
      sectionPages,
      activePage,
      activeInside,
    };
  }, [press, editionOpen, paperPage]);
}
