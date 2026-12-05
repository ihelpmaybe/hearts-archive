/** Reader / library browse surface state — peeled from App. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Hash } from "viem";
import type { ArchiveEntry } from "./archive";
import type { LoadedDoc } from "./loadedDoc";
import { clearDocRoute } from "./protocol";

export function useArchiveReaderState() {
  const [reading, setReading] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [browseError, setBrowseError] = useState<string | null>(null);
  const [doc, setDoc] = useState<LoadedDoc | null>(null);
  const [entries, setEntries] = useState<ArchiveEntry[]>([]);
  const [citeMsg, setCiteMsg] = useState<string | null>(null);
  const [, setLoadSource] = useState<string | null>(null);
  const [expandSeries] = useState<Set<string>>(() => new Set());

  const entriesRef = useRef(entries);
  useEffect(() => {
    entriesRef.current = entries;
  }, [entries]);

  const openHashRef = useRef<string | null>(null);
  const loadRef = useRef<
    (h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>
  >(async () => false);
  const refreshLibraryRef = useRef<
    ((opts?: { mode?: "manual" | "publish" }) => Promise<void>) | null
  >(null);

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

  return {
    reading,
    setReading,
    browsing,
    setBrowsing,
    readError,
    setReadError,
    browseError,
    setBrowseError,
    doc,
    setDoc,
    entries,
    setEntries,
    citeMsg,
    setCiteMsg,
    setLoadSource,
    expandSeries,
    entriesRef,
    openHashRef,
    loadRef,
    refreshLibraryRef,
    closeReader,
  };
}
