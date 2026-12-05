import { useEffect, useMemo, useState } from "react";
import type { Hash } from "viem";
import type { ArchiveEntry, FrontBidEntry } from "./archive";
import { getCachedDoc } from "./cache";
import { unpackArticle } from "./articleFormat";
import {
  formatFrontPriceHint,
  frontBidStats,
} from "./frontPage";
import {
  isOpenEdition,
  layoutEdition,
  maxOpenEditionDay,
  openEditionBids,
  shiftUtcDay,
  utcTodayKey,
  type EditionView,
} from "./editions";
import { listShelf } from "./shelf";
import { collapseSeriesCards } from "./series";
import { isLocalPreviewDoc } from "./uiBits";
import {
  applyDatePreset,
  buildBodyIndex,
  matchEntry,
  parseQuery,
  sortEntries,
  type DatePreset,
  type SearchScope,
  type SearchSort,
} from "./search";

/** Filtered library + press layout + A1 hints — peeled from App. */
export function useArchiveLibraryQuery(opts: {
  entries: ArchiveEntry[];
  fronts: FrontBidEntry[];
  recentLocal: { hash: Hash }[];
  filter: string;
  typeFilter: string;
  scope: SearchScope;
  datePreset: DatePreset;
  sortBy: SearchSort;
  searchBodies: boolean;
  expandSeries: Set<string>;
  editionDay: EditionView;
  bidForDay: string;
}) {
  const {
    entries,
    fronts,
    recentLocal,
    filter,
    typeFilter,
    scope,
    datePreset,
    sortBy,
    searchBodies,
    expandSeries,
    editionDay,
    bidForDay,
  } = opts;

  const [bodyByHash, setBodyByHash] = useState<Map<string, string>>(new Map());
  const [leadPicture, setLeadPicture] = useState("");

  const localHashes = useMemo(() => {
    const shelf = new Set(listShelf().map((s) => s.hash.toLowerCase()));
    for (const r of recentLocal) shelf.add(r.hash.toLowerCase());
    return shelf;
  }, [recentLocal]);

  useEffect(() => {
    if (!searchBodies || entries.length === 0) {
      setBodyByHash(new Map());
      return;
    }
    let cancelled = false;
    void buildBodyIndex(entries.map((e) => e.hash)).then((map) => {
      if (!cancelled) setBodyByHash(map);
    });
    return () => {
      cancelled = true;
    };
  }, [entries, searchBodies]);

  const filtered = useMemo(() => {
    const q = parseQuery(filter);
    let rows = entries.filter((e) => {
      if (isLocalPreviewDoc(e.from)) return false;
      if (typeFilter !== "all" && (e.type || "other") !== typeFilter)
        return false;
      if (scope === "local" && !localHashes.has(e.hash.toLowerCase()))
        return false;
      if (!applyDatePreset(e, datePreset)) return false;
      return matchEntry(e, q, {
        bodyByHash: searchBodies ? bodyByHash : undefined,
      });
    });
    rows = sortEntries(rows, sortBy);
    return rows;
  }, [
    entries,
    filter,
    typeFilter,
    scope,
    localHashes,
    datePreset,
    sortBy,
    searchBodies,
    bodyByHash,
  ]);

  const libraryCards = useMemo(
    () => collapseSeriesCards(filtered, expandSeries),
    [filtered, expandSeries],
  );

  const press = useMemo(
    () => layoutEdition(libraryCards, fronts, editionDay),
    [libraryCards, fronts, editionDay],
  );

  const openPress = useMemo(
    () => layoutEdition(libraryCards, fronts, bidForDay),
    [libraryCards, fronts, bidForDay],
  );

  const frontWinner = openPress.front;
  const minOpenDay = useMemo(() => shiftUtcDay(utcTodayKey(), 1), []);
  const maxOpenDay = useMemo(() => maxOpenEditionDay(), []);
  const a1PriceHint = useMemo(
    () =>
      formatFrontPriceHint(
        frontBidStats(openEditionBids(fronts, bidForDay)),
        bidForDay,
      ),
    [fronts, bidForDay],
  );
  const editionOpen = isOpenEdition(editionDay);

  useEffect(() => {
    const h = press.lead?.entry.hash;
    if (!h) {
      setLeadPicture("");
      return;
    }
    let cancelled = false;
    void getCachedDoc(h).then((cached) => {
      if (cancelled) return;
      if (!cached?.bytes) {
        setLeadPicture("");
        return;
      }
      try {
        const text = new TextDecoder().decode(new Uint8Array(cached.bytes));
        setLeadPicture(unpackArticle(text).picture);
      } catch {
        setLeadPicture("");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [press.lead?.entry.hash]);

  return {
    filtered,
    libraryCards,
    press,
    openPress,
    frontWinner,
    minOpenDay,
    maxOpenDay,
    a1PriceHint,
    editionOpen,
    leadPicture,
  };
}
