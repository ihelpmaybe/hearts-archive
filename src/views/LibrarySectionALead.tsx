/** A1 lead / unpublished — peeled from LibrarySectionA. */
import type { Hash } from "viem";
import { TypeCutPicture } from "../TypeCutPicture";
import { SoftHeld, shortAddr, formatPostedAt } from "../uiBits";
import { formatPls, type PressLayout } from "../frontPage";
import { softMuteHit } from "../softMute";

type Props = {
  editionOpen: boolean;
  press: Pick<PressLayout, "lead" | "front">;
  leadPicture: string;
  likeCounts: Map<string, number>;
  load: (hash: Hash | string) => void | Promise<void>;
};

export function LibrarySectionALead({
  editionOpen,
  press,
  leadPicture,
  likeCounts,
  load,
}: Props) {
  if (press.lead) {
    return (
      <>
        <SoftHeld
          hit={softMuteHit(
            press.lead.entry.title,
            press.lead.entry.summary,
            leadPicture,
          )}
        >
          <button
            type="button"
            className="a1-banner"
            onClick={() => void load(press.lead!.entry.hash)}
          >
            <span className="a1-hed">{press.lead.entry.title}</span>
            {press.lead.entry.summary && (
              <span className="a1-dek">{press.lead.entry.summary}</span>
            )}
          </button>
        </SoftHeld>
        {leadPicture.trim() ? (
          <button
            type="button"
            className="a1-cut"
            onClick={() => void load(press.lead!.entry.hash)}
            aria-label="Open lead story"
          >
            <TypeCutPicture text={leadPicture} className="a1-cut-pic" />
          </button>
        ) : null}
        <p className="a1-byline">
          By {shortAddr(press.lead.entry.from)}
          {formatPostedAt(press.lead.entry.timeStamp)
            ? ` · ${formatPostedAt(press.lead.entry.timeStamp)}`
            : ""}
          {press.front &&
          press.front.manifest.toLowerCase() ===
            press.lead.entry.hash.toLowerCase()
            ? editionOpen
              ? ` · A1 ${formatPls(press.front.valueWei)} PLS (open)`
              : ` · A1 ${formatPls(press.front.valueWei)} PLS (final)`
            : ""}
          {` · ${likeCounts.get(press.lead.entry.hash.toLowerCase()) || 0} likes`}
          {" · Continued inside →"}
        </p>
      </>
    );
  }
  if (editionOpen) {
    return (
      <div className="a1-unpublished">
        <p className="a1-hed">Tomorrow’s paper — unpublished</p>
        <p className="a1-dek">
          No A1 yet — open a story and Buy A1 with PLS (more than the lead; +1
          wei can snipe). Like and tip are separate. Bids lock at that day’s UTC
          midnight.
        </p>
      </div>
    );
  }
  return null;
}
