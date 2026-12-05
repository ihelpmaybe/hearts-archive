/** Inside letter band (B+/C+) — peeled from LibraryBroadsheet. */
import type { Hash } from "viem";
import { TypeCutPicture } from "../TypeCutPicture";
import { SoftHeld, shortAddr, formatPostedAt } from "../uiBits";
import { formatPls, type PressSlot } from "../frontPage";
import { softMuteHit } from "../softMute";

type Props = {
  letter: string;
  sectionLead: PressSlot | null;
  sectionRest: PressSlot[];
  sectionLeadPicture: string;
  likeCounts: Map<string, number>;
  load: (hash: Hash | string) => void | Promise<void>;
};

export function LibraryInsideBand({
  letter,
  sectionLead,
  sectionRest,
  sectionLeadPicture,
  likeCounts,
  load,
}: Props) {
  return (
    <section className="section-band" aria-label={`Section ${letter}`}>
      {sectionLead && (
        <div className="section-lead">
          <SoftHeld
            hit={softMuteHit(
              sectionLead.card.entry.title,
              sectionLead.card.entry.summary,
              sectionLeadPicture,
            )}
          >
            <button
              type="button"
              className="a1-banner"
              onClick={() => void load(sectionLead.card.entry.hash)}
            >
              <span className="slot-kicker section-lead-kicker">
                {sectionLead.label}
                {sectionLead.bid
                  ? ` · ${formatPls(sectionLead.bid.valueWei)} PLS`
                  : ""}
              </span>
              <span className="a1-hed">{sectionLead.card.entry.title}</span>
              {sectionLead.card.entry.summary && (
                <span className="a1-dek">{sectionLead.card.entry.summary}</span>
              )}
            </button>
          </SoftHeld>
          {sectionLeadPicture.trim() ? (
            <button
              type="button"
              className="a1-cut"
              onClick={() => void load(sectionLead.card.entry.hash)}
              aria-label={`Open ${sectionLead.label}`}
            >
              <TypeCutPicture
                text={sectionLeadPicture}
                className="a1-cut-pic"
              />
            </button>
          ) : null}
          <p className="a1-byline">
            By {shortAddr(sectionLead.card.entry.from)}
            {formatPostedAt(sectionLead.card.entry.timeStamp)
              ? ` · ${formatPostedAt(sectionLead.card.entry.timeStamp)}`
              : ""}
            {` · ${likeCounts.get(sectionLead.card.entry.hash.toLowerCase()) || 0} likes`}
          </p>
        </div>
      )}
      {sectionRest.length > 0 && (
        <div className="section-band-grid">
          {sectionRest.map((s) => (
            <SoftHeld
              key={s.card.entry.hash}
              hit={softMuteHit(s.card.entry.title, s.card.entry.summary)}
            >
              <button
                type="button"
                className="story-item section-card"
                onClick={() => void load(s.card.entry.hash)}
              >
                <span className="slot-kicker">
                  {s.label}
                  {s.bid ? ` · ${formatPls(s.bid.valueWei)} PLS` : ""}
                </span>
                <span className="story-hed">{s.card.entry.title}</span>
                {s.card.entry.summary && (
                  <span className="story-dek">
                    {s.card.entry.summary.slice(0, 100)}
                    {s.card.entry.summary.length > 100 ? "…" : ""}
                  </span>
                )}
                <span className="story-meta">
                  {shortAddr(s.card.entry.from)}
                </span>
              </button>
            </SoftHeld>
          ))}
        </div>
      )}
    </section>
  );
}
