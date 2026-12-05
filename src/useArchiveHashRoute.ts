import { useEffect } from "react";
import type { Hash } from "viem";
import { parseRouteHash } from "./protocol";
import type { LoadedDoc } from "./loadedDoc";

/** Deep-link / browser back — open share or clear reader. */
export function useArchiveHashRoute(opts: {
  openShare: (h: Hash) => void | Promise<void>;
  openHashRef: { current: string | null };
  setDoc: (
    v: LoadedDoc | null | ((prev: LoadedDoc | null) => LoadedDoc | null),
  ) => void;
  setReading: (v: boolean) => void;
  setReadError: (v: string | null) => void;
  setLoadSource: (v: string | null) => void;
}) {
  const {
    openShare,
    openHashRef,
    setDoc,
    setReading,
    setReadError,
    setLoadSource,
  } = opts;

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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once
  }, []);
}
