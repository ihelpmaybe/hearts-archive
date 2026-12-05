export function shortAddr(a: string) {
  return `${a.slice(0, 6)}…${a.slice(-4)}`;
}

export function connectorLabel(name: string) {
  const n = name.toLowerCase();
  if (n.includes("metamask")) return "MetaMask";
  if (n.includes("rabby")) return "Rabby";
  if (n.includes("injected") || n === "browser") return "Browser";
  return name;
}

export function isGenericInjected(name: string) {
  const l = connectorLabel(name).toLowerCase();
  return l === "browser" || l === "injected";
}

/** PulseChain is custom EVM — Phantom (and similar) don’t carry chain 369. */
export function isPulseCapableWallet(name: string) {
  const n = name.toLowerCase();
  if (n.includes("phantom")) return false;
  if (n.includes("solana")) return false;
  return true;
}
