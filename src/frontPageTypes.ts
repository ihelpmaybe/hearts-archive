/** Press layout types — peeled from frontPage.ts */
import type { FrontBidEntry } from "./archive";
import type { SeriesCard } from "./series";

/** Paid front face — only these letters sit above the fold as A. */
export const FRONT_A_COUNT = 3;
/** Stories per inside letter (B1–B12, then C1…). */
export const SECTION_PAGE_SIZE = 12;

export type PressSlot = {
  /** A1 · A2 · A3 · B1 · C4 … */
  label: string;
  card: SeriesCard;
  bid: FrontBidEntry | null;
};

export type PressLayout = {
  lead: SeriesCard | null;
  /** A2 + A3 (compat / column face). */
  secondary: SeriesCard[];
  /** @deprecated use `inside` — kept as alias of inside cards. */
  briefs: SeriesCard[];
  /** A1 bid. */
  front: FrontBidEntry | null;
  /** A2 bid. */
  a2: FrontBidEntry | null;
  /** A3 bid. */
  a3: FrontBidEntry | null;
  /** Ordered A1–A3 face slots (bid-backed on Open). */
  aFace: PressSlot[];
  /** B1+ … then C… D… after the A front is full. */
  inside: PressSlot[];
  /** Flat order for keyboard nav. */
  flat: SeriesCard[];
};

export type PressLayoutOpts = {
  /**
   * Open / unpublished paper: never invent an A1 from “first card”.
   * No qualifying bid → lead stays empty. A2/A3 also require bids.
   */
  requireBidForLead?: boolean;
};

export type FrontBidStats = {
  currentWei: bigint | null;
  takeWei: bigint;
  avgWei: bigint | null;
  count: number;
};
