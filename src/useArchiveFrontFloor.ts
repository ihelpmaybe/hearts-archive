import { useEffect } from "react";
import { parseEther } from "viem";
import { minA1Wei } from "./FrontBidBar";
import type { FrontBidEntry } from "./archive";

/** Keep A1 amount at least one wei above the current lead (whole PLS). */
export function useArchiveFrontFloor(opts: {
  docManifest?: string;
  frontWinner: FrontBidEntry | null | undefined;
  frontAmount: string;
  setFrontAmount: (v: string) => void;
}) {
  const { docManifest, frontWinner, frontAmount, setFrontAmount } = opts;

  useEffect(() => {
    if (!docManifest) return;
    const need = minA1Wei(frontWinner ?? null);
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
  }, [docManifest, frontWinner?.valueWei, frontWinner?.hash]);
}
