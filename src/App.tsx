import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useAccount,
  useBalance,
  usePublicClient,
  useSendTransaction,
  useWalletClient,
} from "wagmi";
import { pulsechain } from "wagmi/chains";
import {
  parseEther,
  type Hash,
} from "viem";
import { ArchiveShell } from "./ArchiveShell";
import * as money from "./archiveMoney";
import * as loadApi from "./archiveLoad";
import * as pubApi from "./archivePublish";
import {
  isDeskFace,
  isGalleryFace,
  isReadOnlyFace,
  isStudioFace,
} from "./archiveFace";
import { minA1Wei } from "./FrontBidBar";
import { buildArchiveUiProviderBag } from "./archiveUiProviderBag";
import { createEditionNav, formatEditionShort } from "./editionNav";
import { useArchiveBoot } from "./useArchiveBoot";
import { useArchiveLabToggle } from "./useArchiveLabToggle";
import { useArchiveOpenA1Lead } from "./useArchiveOpenA1Lead";
import { useArchiveToastClears } from "./useToastClear";
import {
  useArchiveDocumentTitle,
  useArchiveLibraryKeys,
  useArchiveOffline,
} from "./useArchiveChromeEffects";
import { createStudioWalletClient } from "./trezor/studioWallet";
import {
  StudioDesktopGate,
  useStudioDesktopBlocked,
} from "./StudioDesktopGate";
import { isLocalPreviewDoc } from "./uiBits";
import { packArticle, unpackArticle } from "./articleFormat";
import { loadAndApplyTheme } from "./theme";
import { loadRecentTipTokens } from "./tipTokens";
import {
  countLikesByManifest,
  type ArchiveEntry,
  type FrontBidEntry,
  type LikeEntry,
} from "./archive";
import {
  formatFrontPriceHint,
  frontBidStats,
  groupInsideByLetter,
} from "./frontPage";
import {
  editionCursor,
  isOpenEdition,
  isOpenPrintedDay,
  layoutEdition,
  maxOpenEditionDay,
  openEditionBids,
  SYNC_LOOKBACK_DAYS,
  shiftUtcDay,
  utcTodayKey,
  type EditionView,
} from "./editions";
import { getCachedDoc, listCachedSummaries } from "./cache";
import { isLabMode } from "./labMode";
import { loadDraft, saveDraft } from "./drafts";
import { loadIncomplete, type IncompletePublish } from "./incomplete";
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
import {
  estimatePublishCostLocal,
  parseRouteHash,
  parseTags,
  clearDocRoute,
  preparePublishPayload,
  type ChunkProgress,
  type PreparedPublish,
} from "./protocol";
import { loadLocalFronts, saveLocalFronts } from "./frontsLocal";
import { listShelf } from "./shelf";
import { collapseSeriesCards } from "./series";
import { isRetiredFront } from "./retiredFront";
import type { LoadedDoc } from "./loadedDoc";

export function App() {
  const deskFace = isDeskFace();
  const galleryFace = isGalleryFace();
  const studioFace = isStudioFace();
  const readOnlyFace = isReadOnlyFace();
  const studioDesktopBlocked = useStudioDesktopBlocked();

  const { address: injectedAddress, isConnected: injectedConnected, chainId } =
    useAccount();
  const publicClient = usePublicClient({ chainId: pulsechain.id });
  const { data: injectedWalletClient } = useWalletClient({
    chainId: pulsechain.id,
  });
  const { sendTransactionAsync } = useSendTransaction();

  const [studioAddress, setStudioAddress] = useState<string | null>(null);
  const studioWalletClient = useMemo(
    () =>
      studioFace && studioAddress
        ? createStudioWalletClient(studioAddress as `0x${string}`)
        : null,
    [studioFace, studioAddress],
  );

  const address = (studioFace ? studioAddress : injectedAddress) as
    | `0x${string}`
    | undefined;
  const isConnected = studioFace ? !!studioAddress : injectedConnected;
  const walletClient = studioFace ? studioWalletClient : injectedWalletClient;
  const wrongChainInjected =
    !studioFace && injectedConnected && chainId !== pulsechain.id;

  const { data: plsBalance } = useBalance({
    address,
    chainId: pulsechain.id,
    query: {
      enabled: !!address,
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  });

  const [hashInput, setHashInput] = useState("");
  const [authorInput, setAuthorInput] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [pictureText, setPictureText] = useState("");
  const [asciiPromptMsg, setAsciiPromptMsg] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [tagsRaw, setTagsRaw] = useState("");
  const [summary, setSummary] = useState("");
  const [lang, setLang] = useState("");
  const [license, setLicense] = useState("");
  const [replaces, setReplaces] = useState("");
  const [telegram, setTelegram] = useState("");
  const [twitter, setTwitter] = useState("");
  const [tipWallet, setTipWallet] = useState("");
  const [prepared, setPrepared] = useState<PreparedPublish | null>(null);
  const [gasHint, setGasHint] = useState<string | null>(null);
  const [costWei, setCostWei] = useState<bigint | null>(null);
  const [reading, setReading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [pubError, setPubError] = useState<string | null>(null);
  const [browseError, setBrowseError] = useState<string | null>(null);
  const [doc, setDoc] = useState<LoadedDoc | null>(null);
  const [chunks, setChunks] = useState<ChunkProgress[]>([]);
  const [lastManifest, setLastManifest] = useState<Hash | null>(null);
  const [entries, setEntries] = useState<ArchiveEntry[]>([]);
  const [filter, setFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("text");
  const archiveOnly = true;
  const searchBodies = true;
  const [sortBy, setSortBy] = useState<SearchSort>("newest");
  const [datePreset, setDatePreset] = useState<DatePreset>("all");
  const [scope, setScope] = useState<SearchScope>("all");
  const [bodyByHash, setBodyByHash] = useState<Map<string, string>>(new Map());
  const [tipAmount, setTipAmount] = useState("1");
  const [tipTokenId, setTipTokenId] = useState("PLS");
  const [tipCustom, setTipCustom] = useState("");
  const [tipping, setTipping] = useState(false);
  const [tipError, setTipError] = useState<string | null>(null);
  const [tipOk, setTipOk] = useState<string | null>(null);
  const [citeMsg, setCiteMsg] = useState<string | null>(null);
  const [offline, setOffline] = useState(
    () => typeof navigator !== "undefined" && navigator.onLine === false,
  );
  const [, setLoadSource] = useState<string | null>(null);
  const [likes, setLikes] = useState<LikeEntry[]>([]);
  const [fronts, setFronts] = useState<FrontBidEntry[]>(() =>
    loadLocalFronts().filter((b) => !isRetiredFront(b)),
  );
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState<string | null>(null);
  const [frontAmount, setFrontAmount] = useState("10");
  const [fronting, setFronting] = useState(false);
  const [frontError, setFrontError] = useState<string | null>(null);
  const [frontOk, setFrontOk] = useState<string | null>(null);
  const [labNote, setLabNote] = useState<string | undefined>();
  const [labOn, setLabOn] = useState(() => isLabMode());
  /** Phone Search sheet — controlled so the bottom tab can open it. */
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const [expandSeries] = useState<Set<string>>(() => new Set());
  const [recentTips, setRecentTips] = useState<`0x${string}`[]>(() =>
    loadRecentTipTokens(),
  );
  const [likesRefreshing, setLikesRefreshing] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [likeOk, setLikeOk] = useState<string | null>(null);
  /** Write: edit form vs local article preview (not the archive reader). */
  const [writeMode, setWriteMode] = useState<"compose" | "preview">("compose");
  const [tab, setTab] = useState<"library" | "post">(() => {
    try {
      const t = sessionStorage.getItem("hearts-archive-tab");
      if (t === "post" || t === "library") return t;
    } catch {
      /* */
    }
    return "library";
  });
  /** Default = tomorrow’s Open (where new A1 bids land). ← for today’s Final. */
  const [editionDay, setEditionDay] = useState<EditionView>(() =>
    shiftUtcDay(utcTodayKey(), 1),
  );
  /** Which open printed day A1 / test-publish claims (default tomorrow). */
  const [bidForDay, setBidForDay] = useState(() =>
    shiftUtcDay(utcTodayKey(), 1),
  );
  /** Broadsheet page face — A / B / C… (not URL hash). */
  const [paperPage, setPaperPage] = useState("A");
  const [leadPicture, setLeadPicture] = useState("");

  useEffect(() => {
    try {
      sessionStorage.setItem("hearts-archive-tab", tab);
    } catch {
      /* */
    }
  }, [tab]);
  const [incomplete, setIncomplete] = useState<IncompletePublish | null>(() =>
    loadIncomplete(),
  );
  const [recentLocal, setRecentLocal] = useState<
    { hash: Hash; title: string; mimeType: string; savedAt: number }[]
  >([]);

  const wrongChain = wrongChainInjected;
  /**
   * Desk face (npm run dev): no wallet gatekeeping — local publish.
   * Gallery: read-only (no local spend theater).
   * Press / Studio: wallets on unless Lab seed.
   * Same repo — not a second GitHub.
   */
  const walletUiOff = deskFace || labOn;
  const entriesRef = useRef(entries);
  const openHashRef = useRef<string | null>(null);
  const loadRef = useRef<
    (h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>
  >(async () => false);
  const refreshLibraryRef = useRef<
    ((opts?: { mode?: "manual" | "publish" }) => Promise<void>) | null
  >(null);

  /** Leave the interior reader — Front page / Esc / cleared deep-link. */
  const closeReader = useCallback(() => {
    setDoc((prev) => {
      if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl);
      return null;
    });
    openHashRef.current = null;
    setReading(false);
    setReadError(null);
    setLoadSource(null);
    clearDocRoute();
  }, []);

  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  const refreshRecentLocal = useCallback(async () => {
    const next = await listCachedSummaries();
    setRecentLocal((prev) => {
      if (
        prev.length === next.length &&
        prev.every((p, i) => p.hash === next[i]?.hash && p.savedAt === next[i]?.savedAt)
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  /** Autosave only after hydrate re-render — empty first paint must not wipe title. */
  const [draftHydrated, setDraftHydrated] = useState(false);

  useEffect(() => {
    const stuck = loadIncomplete();
    if (stuck) {
      setIncomplete(stuck);
      setTitle(stuck.title);
      setTagsRaw(stuck.tagsRaw);
      setSummary(stuck.summary);
      setLang(stuck.lang);
      setLicense(stuck.license);
      setReplaces(stuck.replaces);
      setChunks(stuck.progress);
      if (stuck.bodyText != null) setBodyText(stuck.bodyText);
      if (stuck.pictureText != null) setPictureText(stuck.pictureText);
      setTab("post");
      setWriteMode("compose");
      setDraftHydrated(true);
      return;
    }
    const d = loadDraft();
    if (d) {
      setTitle(d.title || "");
      setTagsRaw(d.tagsRaw || "");
      setSummary(d.summary || "");
      setLang(d.lang || "");
      setLicense(d.license || "");
      setReplaces(d.replaces || "");
      setTelegram(d.telegram || "");
      setTwitter(d.twitter || "");
      setTipWallet(d.tipWallet || "");
      if (d.bodyText) setBodyText(d.bodyText);
      if (d.pictureText) setPictureText(d.pictureText);
    }
    setDraftHydrated(true);
  }, []);

  useEffect(() => {
    if (!draftHydrated) return;
    saveDraft({
      title,
      tagsRaw,
      note: "",
      summary,
      lang,
      license,
      replaces,
      cw: false,
      bodyText,
      pictureText,
      telegram,
      twitter,
      tipWallet,
    });
  }, [
    draftHydrated,
    title,
    tagsRaw,
    summary,
    lang,
    license,
    replaces,
    bodyText,
    pictureText,
    telegram,
    twitter,
    tipWallet,
  ]);

  function loadHost(): loadApi.LoadHost {
    return {
      publicClient,
      archiveOnly,
      authorInput,
      likes,
      fronts,
      refreshRecentLocal,
      openHashRef,
      entriesRef,
      loadRef,
      refreshLibraryRef,
      setDoc,
      setLoadSource,
      setHashInput,
      setEntries,
      setTab,
      setReadError,
      setCiteMsg,
      setLikeOk,
      setTipOk,
      setTipError,
      setReading,
      setBrowsing,
      setBrowseError,
      setLikes,
      setFronts,
    };
  }

  const load = useCallback(
    async (manifestHash: Hash, opts?: { goRead?: boolean }) =>
      loadApi.loadDocument(loadHost(), manifestHash, opts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    loadRef.current = load;
  }, [load]);

  const likeCounts = useMemo(() => countLikesByManifest(likes), [likes]);

  const loadLocalLibrary = useCallback(async () => {
    await loadApi.loadLocalLibrary(loadHost());
  }, []);

  const refreshLibrary = useCallback(
    async (opts?: { mode?: "manual" | "publish" }) => {
      await loadApi.refreshLibrary(loadHost(), opts);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    refreshLibraryRef.current = refreshLibrary;
  }, [refreshLibrary]);

  const openShare = useCallback(async (h: Hash) => {
    await loadApi.openShare(loadHost(), h);
  }, []);

  useEffect(() => {
    const fromRoute = parseRouteHash(window.location.hash);
    if (fromRoute) {
      void openShare(fromRoute);
    }
    const onHash = () => {
      const h = parseRouteHash(window.location.hash);
      if (h) {
        void openShare(h);
        return;
      }
      // Browser ← / cleared # — drop the reader (was a no-op before)
      setDoc((prev) => {
        if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl);
        return null;
      });
      openHashRef.current = null;
      setReading(false);
      setReadError(null);
      setLoadSource(null);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => {
      window.removeEventListener("hashchange", onHash);
      window.removeEventListener("popstate", onHash);
    };
  }, []);

  useEffect(() => {
    void loadAndApplyTheme().catch(() => {
      /* Venus CSS defaults still apply */
    });
  }, []);

  // Persist A1 bids (local test + synced) so sole bidder keeps the lead after refresh
  useEffect(() => {
    saveLocalFronts(fronts);
  }, [fronts]);

  // Keep Open date fresh across UTC midnight
  useEffect(() => {
    if (!isOpenPrintedDay(bidForDay)) {
      setBidForDay(shiftUtcDay(utcTodayKey(), 1));
    }
  }, [bidForDay]);

  useArchiveOpenA1Lead({ editionDay, entries, fronts, setFronts });

  useArchiveBoot({
    loadLocalLibrary,
    refreshRecentLocal,
    setLikes,
    setFronts,
    setEntries,
    setLabNote,
    setEditionDay,
    setPaperPage,
    setTab,
  });

  const publishSource = useMemo(() => {
    const packed = packArticle(pictureText, bodyText);
    if (!packed.trim() || packed === " ") return null;
    const name =
      (title.trim() || "note").replace(/[^\w.-]+/g, "_").slice(0, 48) + ".txt";
    return new File([packed], name, { type: "text/plain;charset=utf-8" });
  }, [bodyText, pictureText, title]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!publishSource) {
        setPrepared(null);
        setGasHint(null);
        setCostWei(null);
        return;
      }
      try {
        const p = await preparePublishPayload(publishSource);
        if (cancelled) return;
        setPrepared(p);
        // Local heuristic only — no estimateGas / getGasPrice while typing
        const est = estimatePublishCostLocal({
          prepared: p,
          meta: {
            title,
            tags: parseTags(tagsRaw),
            summary,
            lang,
            license,
            replaces,
            telegram,
            twitter,
            tipWallet,
          },
        });
        if (!cancelled) {
          setCostWei(est.wei);
          setGasHint(
            `~${est.txs} txs · ~${Number(est.pls).toPrecision(3)} PLS · free est` +
              (p.encoding === "gzip" ? ` · gzip −${p.savedPct}%` : ""),
          );
        }
      } catch (e) {
        if (!cancelled) {
          setPrepared(null);
          setCostWei(null);
          setGasHint(e instanceof Error ? e.message : String(e));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    publishSource,
    title,
    tagsRaw,
    summary,
    lang,
    license,
    replaces,
    telegram,
    twitter,
    tipWallet,
  ]);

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
      if (typeFilter !== "all" && (e.type || "other") !== typeFilter) return false;
      if (scope === "local" && !localHashes.has(e.hash.toLowerCase())) return false;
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
  /** A1 race for the selected open day (default tomorrow, up to +7). */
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
    // Must read raw cache — bodyByHash is lowercased for search and breaks markers.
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

  const shortFunds =
    !!plsBalance &&
    costWei != null &&
    plsBalance.value < (costWei * 12n) / 10n;

  const hasActiveSearch =
    !!filter.trim() ||
    typeFilter !== "text" ||
    datePreset !== "all" ||
    scope !== "all" ||
    sortBy !== "newest";

  function clearSearch() {
    setFilter("");
    setTypeFilter("text");
    setDatePreset("all");
    setScope("all");
    setSortBy("newest");
    setAuthorInput("");
  }

  function pubHost(): pubApi.PublishHost {
    return {
      readOnlyFace, walletUiOff, studioFace, isConnected,
      walletClient, publicClient, address, chainId,
      pictureText, bodyText, title, tagsRaw, summary, lang, license,
      replaces, telegram, twitter, tipWallet, bidForDay,
      publishSource, prepared, costWei, plsBalance, incomplete, chunks, entries,
      setWriteMode, setPubError, setTitle, setBodyText, setPictureText,
      setTagsRaw, setSummary, setLang, setLicense, setReplaces, setTelegram,
      setTwitter, setTipWallet, setChunks, setPublishing, setBidForDay,
      setFronts, setEntries, setLastManifest, setEditionDay, setTab, setCiteMsg,
      setIncomplete, closeReader, refreshRecentLocal, load, refreshLibrary,
    };
  }

  function previewLocalPost() { pubApi.previewLocalPost(pubHost()); }
  function resetCompose() { pubApi.resetCompose(pubHost()); }
  function clickPublish() { pubApi.clickPublish(pubHost()); }
  async function runPublish(resume: boolean) { await pubApi.runPublish(pubHost(), resume); }

  function moneyHost(): money.MoneyHost {
    return {
      readOnlyFace, walletUiOff, wrongChain, studioFace, deskFace,
      address, walletClient, publicClient, sendTransactionAsync, chainId,
      doc, tipAmount, tipTokenId, tipCustom, frontAmount, bidForDay,
      lastManifest, likes, fronts, libraryCards, frontWinner,
      setTipError, setTipOk, setTipping, setCiteMsg, setRecentTips,
      setLikes, setFronts, setLiking, setLikeError, setLikeOk,
      setFronting, setFrontError, setFrontOk, setEditionDay, setBidForDay,
      setLastManifest, setBackupMsg, setBrowseError, setLikesRefreshing,
      setEntries, setTab, closeReader, loadLocalLibrary,
    };
  }

  async function copyCite() { await money.copyCite(moneyHost()); }
  async function copyLink() { await money.copyLink(moneyHost()); }
  async function tipAuthor() { await money.tipAuthor(moneyHost()); }
  async function refreshLikesOnly() { await money.refreshLikesOnly(moneyHost()); }
  async function exportBackup() { await money.exportBackup(moneyHost()); }
  async function importBackupFile(file: File) { await money.importBackupFile(moneyHost(), file); }
  async function buyFrontPage() { await money.buyFrontPage(moneyHost()); }

  /** Keep A1 amount at least one wei above the current lead (whole PLS). */
  useEffect(() => {
    if (!doc) return;
    const need = minA1Wei(frontWinner);
    let cur = 0n;
    try {
      cur = parseEther(frontAmount || "0");
    } catch {
      cur = 0n;
    }
    if (cur >= need) return;
    const wholePls = (need + 10n ** 18n - 1n) / 10n ** 18n;
    setFrontAmount(wholePls.toString());
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only bump when lead/story changes
  }, [doc?.manifestHash, frontWinner?.valueWei, frontWinner?.hash]);

  async function runA1A2Duel() { await money.runA1A2Duel(moneyHost()); }
  async function likeDoc() { await money.likeDoc(moneyHost()); }

  const canRetry = chunks.some((c) => c.status === "error");

  useArchiveToastClears({
    citeMsg,
    setCiteMsg,
    likeOk,
    setLikeOk,
    tipOk,
    setTipOk,
    backupMsg,
    setBackupMsg,
    frontOk,
    setFrontOk,
  });

  useArchiveOffline(setOffline);

  const todayKey = utcTodayKey();
  const yesterdayKey = shiftUtcDay(todayKey, -1);
  const tomorrowKey = shiftUtcDay(todayKey, 1);
  const maxOpenKey = maxOpenEditionDay(todayKey);
  const minPastKey = shiftUtcDay(todayKey, -SYNC_LOOKBACK_DAYS);
  const editionCursorKey = editionCursor(editionDay);
  const pastDisplayKey =
    editionCursorKey < todayKey ? editionCursorKey : yesterdayKey;
  const futureDisplayKey =
    editionCursorKey > todayKey ? editionCursorKey : tomorrowKey;

  // Keep cursor inside lookback … open horizon
  useEffect(() => {
    const c = editionCursor(editionDay);
    if (c > maxOpenKey) {
      setEditionDay(maxOpenKey);
      setBidForDay(maxOpenKey);
    } else if (c < minPastKey) {
      setEditionDay(minPastKey);
    }
  }, [editionDay, maxOpenKey, minPastKey]);

  const { pickEditionDay, stepEditionPast, stepEditionFuture } =
    createEditionNav({
      setEditionDay,
      setPaperPage,
      setBidForDay,
      todayKey,
      editionCursorKey,
      yesterdayKey,
      tomorrowKey,
      minPastKey,
      maxOpenKey,
    });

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

  useArchiveDocumentTitle({
    tab,
    docTitle: doc?.title,
    editionCursorKey,
    todayKey,
    yesterdayKey,
    tomorrowKey,
  });

  useArchiveLibraryKeys({
    tab,
    pressFlat: press.flat,
    doc,
    load,
    closeReader,
  });

  const onLabToggle = useArchiveLabToggle(
    setLabOn,
    setLabNote,
    setLikes,
    setFronts,
    setEntries,
  );

    const uiValue = buildArchiveUiProviderBag({
    a1PriceHint, a2Slot, a3Slot, activeInside, activePage, editionCursorKey, editionOpen, filtered,
    formatEditionShort, futureDisplayKey, hasSectionA, insideBands, leadPicture, maxOpenDay, minOpenDay, pastDisplayKey,
    pickEditionDay, press, sectionPages, stepEditionFuture, stepEditionPast, todayKey, deskFace, galleryFace,
    readOnlyFace, studioFace, walletUiOff, wrongChain, address, isConnected, publicClient, walletClient,
    asciiPromptMsg, bidForDay, bodyText, canRetry, chunks, gasHint, incomplete, lang,
    lastManifest, license, pictureText, prepared, pubError, publishSource, publishing, replaces,
    setAsciiPromptMsg, setBidForDay, setBodyText, setChunks, setEditionDay, setFrontAmount, setIncomplete, setLang,
    setLastManifest, setLicense, setPaperPage, setPictureText, setPubError, setReplaces, setSummary, setTagsRaw,
    setTelegram, setTipAmount, setTipCustom, setTipTokenId, setTipWallet, setTitle, setTwitter, setWriteMode,
    shortFunds, summary, tagsRaw, telegram, tipAmount, tipTokenId, tipWallet, title,
    twitter, writeMode, browseError, browsing, doc, frontAmount, frontError, frontOk,
    frontWinner, fronting, hasActiveSearch, labNote, labOn, likeCounts, likeError, likeOk,
    likes, liking, load, readError, reading, recentTips, tipping, backupMsg,
    buyFrontPage, clickPublish, clearSearch, closeReader, copyCite, copyLink, likeDoc, previewLocalPost,
    refreshLibrary, resetCompose, runPublish, setTab, tipAuthor, tipError, tipOk,
  });

  if (studioFace && studioDesktopBlocked) {
    return <StudioDesktopGate />;
  }

  return (
    <ArchiveShell
      mobileToolsOpen={mobileToolsOpen}
      galleryFace={galleryFace}
      studioFace={studioFace}
      offline={offline}
      citeMsg={citeMsg}
      tab={tab}
      uiValue={uiValue}
            rail={{
        tab, mobileToolsOpen, setMobileToolsOpen, filter, setFilter, hasActiveSearch,
        clearSearch, typeFilter, setTypeFilter, sortBy, setSortBy, datePreset,
        setDatePreset, scope, setScope, authorInput, setAuthorInput, likesRefreshing,
        browsing, refreshLikesOnly, exportBackup, deskFace, runA1A2Duel, importBackupFile,
        labOn, onLabToggle, hashInput, setHashInput, reading, openShare,
        closeReader, galleryFace, incomplete, setWriteMode, setTab, setCiteMsg,
        refreshLibrary, studioFace, walletUiOff, studioAddress, setStudioAddress,
      }}
      mobileTab={{
        tab,
        mobileToolsOpen,
        setMobileToolsOpen,
        setWriteMode,
        setTab,
        closeReader,
        galleryFace,
        incomplete,
        setCiteMsg,
        browsing,
        refreshLibrary,
      }}
    />
  );
}
