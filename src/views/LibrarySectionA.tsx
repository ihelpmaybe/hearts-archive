import type { Hash } from "viem";
import { type PressLayout, type PressSlot } from "../frontPage";
import { LibrarySectionALead } from "./LibrarySectionALead";
import { LibrarySectionASecondary } from "./LibrarySectionASecondary";

export type LibrarySectionAProps = {
  hasSectionA: boolean;
  editionOpen: boolean;
  press: Pick<PressLayout, "lead" | "front">;
  sectionPages: string[];
  activePage: string;
  a2Slot: PressSlot | null;
  a3Slot: PressSlot | null;
  leadPicture: string;
  likeCounts: Map<string, number>;
  load: (hash: Hash | string) => void | Promise<void>;
};

/** A1–A3 front face — peeled from LibraryBroadsheet. */
export function LibrarySectionA({
  hasSectionA,
  editionOpen,
  press,
  sectionPages,
  activePage,
  a2Slot,
  a3Slot,
  leadPicture,
  likeCounts,
  load,
}: LibrarySectionAProps) {
  if (
    !(
      (activePage === "A" ||
        (!sectionPages.length && editionOpen && !press.lead)) &&
      (hasSectionA || (editionOpen && !press.lead))
    )
  ) {
    return null;
  }
  return (
    <section className="section-band section-band--a" aria-label="Section A">
      <LibrarySectionALead
        editionOpen={editionOpen}
        press={press}
        leadPicture={leadPicture}
        likeCounts={likeCounts}
        load={load}
      />
      <LibrarySectionASecondary
        a2Slot={a2Slot}
        a3Slot={a3Slot}
        likeCounts={likeCounts}
        load={load}
      />
    </section>
  );
}
