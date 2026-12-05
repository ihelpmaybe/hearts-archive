import type { Hash } from "viem";
import { PULSE_CHAIN_ID } from "./protocolConsts";

export function parseRouteHash(hash: string): Hash | null {
  const raw = hash.replace(/^#/, "").trim();
  const m = raw.match(/(0x[a-fA-F0-9]{64})/);
  return m ? (m[1].toLowerCase() as Hash) : null;
}

/** Leave the reader without leaving a sticky deep-link (reload-safe). */
export function clearDocRoute(): void {
  if (typeof window === "undefined") return;
  if (!parseRouteHash(window.location.hash)) return;
  const base = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, "", `${base}#/`);
}

export function sharePath(manifestHash: Hash): string {
  return `#/${PULSE_CHAIN_ID}/${manifestHash}`;
}

export function shareUrl(manifestHash: Hash): string {
  if (typeof window === "undefined") return sharePath(manifestHash);
  return `${window.location.origin}${window.location.pathname}${sharePath(manifestHash)}`;
}
