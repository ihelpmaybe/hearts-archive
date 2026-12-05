/** load / refresh / share wiring — peeled from App. */
import { useCallback, useEffect } from "react";
import type { Hash } from "viem";
import type { MutableRefObject } from "react";
import * as loadApi from "./archiveLoad";
import type { ArchiveEntry } from "./archive";

type Refs = {
  loadRef: MutableRefObject<(h: Hash, opts?: { goRead?: boolean }) => Promise<boolean>>;
  refreshLibraryRef: MutableRefObject<
    ((opts?: { mode?: "manual" | "publish" }) => Promise<void>) | null
  >;
};

export function useArchiveLoadPipeline(
  loadHost: () => loadApi.LoadHost,
  refs: Refs,
) {
  const loadRef = refs.loadRef;
  const refreshLibraryRef = refs.refreshLibraryRef;

  const load = useCallback(
    async (manifestHash: Hash, opts?: { goRead?: boolean }) =>
      loadApi.loadDocument(loadHost(), manifestHash, opts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    loadRef.current = load;
  }, [load]); // loadRef is stable

  const loadLocalLibrary = useCallback(async () => {
    await loadApi.loadLocalLibrary(loadHost());
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  }, [refreshLibrary]); // refreshLibraryRef is stable

  const openShare = useCallback(async (h: Hash) => {
    await loadApi.openShare(loadHost(), h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { load, loadLocalLibrary, refreshLibrary, openShare };
}

export type { ArchiveEntry };
