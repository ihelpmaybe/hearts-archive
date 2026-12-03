import { useEffect } from "react";
import type { EditionView } from "./editions";
import type { LoadedDoc } from "./loadedDoc";

export function useArchiveDocumentTitle(opts: {
  tab: "library" | "post";
  docTitle: string | undefined;
  editionCursorKey: EditionView;
  todayKey: string;
  yesterdayKey: string;
  tomorrowKey: string;
}) {
  const {
    tab,
    docTitle,
    editionCursorKey,
    todayKey,
    yesterdayKey,
    tomorrowKey,
  } = opts;
  useEffect(() => {
    const dayLabel =
      editionCursorKey === todayKey
        ? "Today"
        : editionCursorKey === yesterdayKey
          ? "Yesterday"
          : editionCursorKey === tomorrowKey
            ? "Tomorrow"
            : editionCursorKey;
    if (tab === "post") {
      document.title = `Write · Heart’s Archive`;
      return;
    }
    if (docTitle) {
      document.title = `${docTitle} · Heart’s Archive`;
      return;
    }
    document.title = `Heart’s Archive · ${dayLabel}`;
  }, [tab, docTitle, editionCursorKey, todayKey, yesterdayKey, tomorrowKey]);
}

export function useArchiveOffline(setOffline: (v: boolean) => void) {
  useEffect(() => {
    function goOff() {
      setOffline(true);
    }
    function goOn() {
      setOffline(false);
    }
    window.addEventListener("offline", goOff);
    window.addEventListener("online", goOn);
    return () => {
      window.removeEventListener("offline", goOff);
      window.removeEventListener("online", goOn);
    };
  }, [setOffline]);
}

export function useArchiveLibraryKeys(opts: {
  tab: "library" | "post";
  pressFlat: { entry: { hash: string } }[];
  doc: LoadedDoc | null;
  load: (h: `0x${string}`, opts?: { goRead?: boolean }) => Promise<boolean>;
  closeReader: () => void;
}) {
  const { tab, pressFlat, doc, load, closeReader } = opts;
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (
        t &&
        (t.tagName === "INPUT" ||
          t.tagName === "TEXTAREA" ||
          t.tagName === "SELECT" ||
          t.isContentEditable)
      ) {
        return;
      }
      if (tab !== "library") return;
      if (e.key === "Escape") {
        closeReader();
        return;
      }
      if (e.key !== "j" && e.key !== "k") return;
      e.preventDefault();
      const hashes = pressFlat.map((c) => c.entry.hash.toLowerCase());
      if (!hashes.length) return;
      const cur = doc?.manifestHash.toLowerCase() || "";
      let idx = hashes.indexOf(cur);
      if (idx < 0) idx = e.key === "j" ? -1 : 0;
      const next =
        e.key === "j"
          ? Math.min(hashes.length - 1, idx + 1)
          : Math.max(0, idx <= 0 ? 0 : idx - 1);
      const h = pressFlat[next]?.entry.hash;
      if (h) void load(h as `0x${string}`);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tab, pressFlat, doc, load, closeReader]);
}