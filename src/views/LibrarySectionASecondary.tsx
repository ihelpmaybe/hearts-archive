/** A2/A3 secondary grid — peeled from LibrarySectionA. */
import type { Hash } from "viem";
import { SoftHeld, shortAddr } from "../uiBits";
import { formatPls, type PressSlot } from "../frontPage";
import { softMuteHit } from "../softMute";

type Props = {
  a2Slot: PressSlot | null;
  a3Slot: PressSlot | null;
  likeCounts: Map<string, number>;
  load: (hash: Hash | string) => void | Promise<void>;
};

export function LibrarySectionASecondary({
  a2Slot,
  a3Slot,
  likeCounts,
  load,
}: Props) {
  if (!(a2Slot || a3Slot)) return null;
  return (
    <div className="a1-grid a1-grid--secondary">
      {a2Slot && (
        <div className="a1-col">
          <SoftHeld
            hit={softMuteHit(a2Slot.card.entry.title, a2Slot.card.entry.summary)}
          >
            <button
              type="button"
              className="story-item lead-col"
              onClick={() => void load(a2Slot.card.entry.hash)}
            >
              <span className="slot-kicker">
                A2
                {a2Slot.bid
                  ? ` · ${formatPls(a2Slot.bid.valueWei)} PLS`
                  : ""}
              </span>
              <span className="a1-col-hed">{a2Slot.card.entry.title}</span>
              {a2Slot.card.entry.summary && (
                <span className="story-dek">{a2Slot.card.entry.summary}</span>
              )}
              <span className="story-meta">
                {shortAddr(a2Slot.card.entry.from)} ·{" "}
                {likeCounts.get(a2Slot.card.entry.hash.toLowerCase()) || 0} likes
              </span>
            </button>
          </SoftHeld>
        </div>
      )}
      {a3Slot && (
        <div className="a1-col a1-col-mid">
          <SoftHeld
            hit={softMuteHit(a3Slot.card.entry.title, a3Slot.card.entry.summary)}
          >
            <button
              type="button"
              className="story-item mid-wrap"
              onClick={() => void load(a3Slot.card.entry.hash)}
            >
              <span className="slot-kicker">
                A3
                {a3Slot.bid
                  ? ` · ${formatPls(a3Slot.bid.valueWei)} PLS`
                  : ""}
              </span>
              {a3Slot.card.entry.summary && (
                <span className="story-dek mid-dek-top">
                  {a3Slot.card.entry.summary.slice(0, 120)}
                  {a3Slot.card.entry.summary.length > 120 ? "…" : ""}
                </span>
              )}
              <span className="story-hed mid-hed">
                {a3Slot.card.entry.title}
              </span>
              <span className="story-meta">
                {shortAddr(a3Slot.card.entry.from)}
              </span>
            </button>
          </SoftHeld>
        </div>
      )}
    </div>
  );
}
