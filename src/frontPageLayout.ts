/** A1–A3 / inside slot layout — peeled from frontPage.ts */
import type { FrontBidEntry } from "./archive";
import type { SeriesCard } from "./series";
import {
  FRONT_A_COUNT,
  SECTION_PAGE_SIZE,
  type PressLayout,
  type PressLayoutOpts,
  type PressSlot,
} from "./frontPageTypes";

/**
 * B=0 → "B" … Z=24 → "Z", then AA, AB… (no silent Z collision on huge papers).
 */
export function sectionLetter(pageIndex: number): string {
  const i = Math.max(0, pageIndex);
  if (i < 25) return String.fromCharCode(66 + i); // B–Z
  const o = i - 25;
  const hi = Math.floor(o / 26);
  const lo = o % 26;
  return `${String.fromCharCode(65 + hi)}${String.fromCharCode(65 + lo)}`;
}

/** 0-based rank after A front → B1, B2, … B12, C1, … AA1… */
export function insideSlotLabel(index0: number): string {
  const page = Math.floor(index0 / SECTION_PAGE_SIZE);
  const n = (index0 % SECTION_PAGE_SIZE) + 1;
  return `${sectionLetter(page)}${n}`;
}

function bestBidsByManifest(
  cards: SeriesCard[],
  bids: FrontBidEntry[],
): Map<string, FrontBidEntry> {
  const byHash = new Set(cards.map((c) => c.entry.hash.toLowerCase()));
  const best = new Map<string, FrontBidEntry>();
  for (const b of bids) {
    const key = b.manifest.toLowerCase();
    if (!byHash.has(key)) continue;
    const prev = best.get(key);
    if (
      !prev ||
      b.valueWei > prev.valueWei ||
      (b.valueWei === prev.valueWei && b.timeStamp > prev.timeStamp)
    ) {
      best.set(key, b);
    }
  }
  return best;
}

function rankCards(
  cards: SeriesCard[],
  best: Map<string, FrontBidEntry>,
): SeriesCard[] {
  return [...cards].sort((a, b) => {
    const ba = best.get(a.entry.hash.toLowerCase());
    const bb = best.get(b.entry.hash.toLowerCase());
    const va = ba?.valueWei ?? 0n;
    const vb = bb?.valueWei ?? 0n;
    if (vb !== va) return vb > va ? 1 : -1;
    return (b.entry.timeStamp || 0) - (a.entry.timeStamp || 0);
  });
}

/**
 * A1–A3 = top three paid bids (front).
 * Rank 4+ → B1…B12, then C1…, D1… (SECTION_PAGE_SIZE each).
 * Unbid stories never take A on an Open paper; they fill B+ after paid ranks.
 */
export function layoutPressPage(
  cards: SeriesCard[],
  bids: FrontBidEntry[],
  opts?: PressLayoutOpts,
): PressLayout {
  const empty: PressLayout = {
    lead: null,
    secondary: [],
    briefs: [],
    front: null,
    a2: null,
    a3: null,
    aFace: [],
    inside: [],
    flat: [],
  };
  if (!cards.length) return empty;

  const byHash = new Map(
    cards.map((c) => [c.entry.hash.toLowerCase(), c] as const),
  );
  const best = bestBidsByManifest(cards, bids);
  const rankedBids = [...best.values()].sort((a, b) => {
    if (b.valueWei !== a.valueWei) return b.valueWei > a.valueWei ? 1 : -1;
    return b.timeStamp - a.timeStamp;
  });

  const aFace: PressSlot[] = [];
  for (let i = 0; i < FRONT_A_COUNT; i++) {
    const bid = rankedBids[i];
    if (!bid) break;
    const card = byHash.get(bid.manifest.toLowerCase());
    if (!card) continue;
    aFace.push({ label: `A${i + 1}`, card, bid });
  }

  if (!aFace.length && !opts?.requireBidForLead) {
    const fallback = rankCards(cards, best)[0];
    if (fallback) {
      aFace.push({
        label: "A1",
        card: fallback,
        bid: best.get(fallback.entry.hash.toLowerCase()) || null,
      });
    }
  }

  const aKeys = new Set(aFace.map((s) => s.card.entry.hash.toLowerCase()));
  const rest = rankCards(
    cards.filter((c) => !aKeys.has(c.entry.hash.toLowerCase())),
    best,
  );
  const inside: PressSlot[] = rest.map((card, i) => ({
    label: insideSlotLabel(i),
    card,
    bid: best.get(card.entry.hash.toLowerCase()) || null,
  }));

  const lead = aFace[0]?.card || null;
  const secondary = aFace.slice(1).map((s) => s.card);
  const briefs = inside.map((s) => s.card);
  const flat = [...aFace, ...inside].map((s) => s.card);

  return {
    lead,
    secondary,
    briefs,
    front: aFace[0]?.bid || null,
    a2: aFace[1]?.bid || null,
    a3: aFace[2]?.bid || null,
    aFace,
    inside,
    flat,
  };
}

/** Group B1… / C1… bands for the face. */
export function groupInsideByLetter(
  inside: PressSlot[],
): { letter: string; slots: PressSlot[] }[] {
  const map = new Map<string, PressSlot[]>();
  for (const s of inside) {
    const letter = s.label.replace(/\d+$/, "") || "B";
    const row = map.get(letter);
    if (row) row.push(s);
    else map.set(letter, [s]);
  }
  return [...map.entries()].map(([letter, slots]) => ({ letter, slots }));
}
