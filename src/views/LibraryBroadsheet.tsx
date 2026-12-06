import { useEffect, useState } from "react";
import type { Hash } from "viem";
import { type PressLayout, type PressSlot } from "../frontPage";
import { getCachedDoc } from "../cache";
import { unpackArticle } from "../articleFormat";
import { LibrarySectionA } from "./LibrarySectionA";
import { LibrarySectionNav } from "./LibrarySectionNav";
import { LibraryInsideBand } from "./LibraryInsideBand";

export type InsideBand = {
  letter: string;
  slots: PressSlot[];
};

export type LibraryBroadsheetProps = {
  hasSectionA: boolean;
  insideBands: InsideBand[];
  editionOpen: boolean;
  press: Pick<PressLayout, "lead" | "front">;
  sectionPages: string[];
  activePage: string;
  setPaperPage: (letter: string) => void;
  a2Slot: PressSlot | null;
  a3Slot: PressSlot | null;
  activeInside: InsideBand | undefined;
  leadPicture: string;
  likeCounts: Map<string, number>;
  load: (hash: Hash | string) => void | Promise<void>;
};

/** Front paper face: section nav + A1–A3 + inside bands. */
export function LibraryBroadsheet({
  hasSectionA,
  insideBands,
  editionOpen,
  press,
  sectionPages,
  activePage,
  setPaperPage,
  a2Slot,
  a3Slot,
  activeInside,
  leadPicture,
  likeCounts,
  load,
}: LibraryBroadsheetProps) {
  const sectionLead = activeInside?.slots?.[0] ?? null;
  const sectionRest = activeInside?.slots?.slice(1) ?? [];
  const [sectionLeadPicture, setSectionLeadPicture] = useState("");

  useEffect(() => {
    const h = sectionLead?.card?.entry?.hash as Hash | undefined;
    if (!h) {
      setSectionLeadPicture("");
      return;
    }
    let cancelled = false;
    void getCachedDoc(h).then((cached) => {
      if (cancelled) return;
      if (!cached?.bytes) {
        setSectionLeadPicture("");
        return;
      }
      try {
        const text = new TextDecoder().decode(new Uint8Array(cached.bytes));
        setSectionLeadPicture(unpackArticle(text).picture);
      } catch {
        setSectionLeadPicture("");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [sectionLead?.card?.entry?.hash]);

  return (
    <div className="broadsheet">
      <LibrarySectionNav
        hasSectionA={hasSectionA}
        insideBandsLen={insideBands.length}
        editionOpen={editionOpen}
        hasLead={!!press.lead}
        sectionPages={sectionPages}
        activePage={activePage}
        setPaperPage={setPaperPage}
      />
      <LibrarySectionA
        hasSectionA={hasSectionA}
        editionOpen={editionOpen}
        press={press}
        sectionPages={sectionPages}
        activePage={activePage}
        a2Slot={a2Slot}
        a3Slot={a3Slot}
        leadPicture={leadPicture}
        likeCounts={likeCounts}
        load={load}
      />
      {activeInside && (
        <LibraryInsideBand
          letter={activeInside.letter}
          sectionLead={sectionLead}
          sectionRest={sectionRest}
          sectionLeadPicture={sectionLeadPicture}
          likeCounts={likeCounts}
          load={load}
        />
      )}
      {!press.lead && !a2Slot && !a3Slot && insideBands.length === 0 && (
        <p className="story-meta">More stories after Sync.</p>
      )}
    </div>
  );
}
