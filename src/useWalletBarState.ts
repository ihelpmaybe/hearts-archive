/** WalletBar open/rpc/copied + connector filter — peeled from WalletBar. */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  useAccount,
  useBalance,
  useConnect,
  useDisconnect,
  useSwitchChain,
} from "wagmi";
import { pulsechain } from "wagmi/chains";
import { formatEther } from "viem";
import { getPulseRpcUrls, setPulseRpcUrl } from "./wagmi";
import {
  connectorLabel,
  isGenericInjected,
  isPulseCapableWallet,
} from "./walletBarUtils";
import { useWalletBarDismiss } from "./useWalletBarDismiss";

export function useWalletBarState() {
  const { address, isConnected, chainId, status } = useAccount();
  const { connect, connectors, isPending, error: connectError, reset } =
    useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: switching, error: switchError } =
    useSwitchChain();
  const { data: balance, isFetching: balLoading } = useBalance({
    address,
    chainId: pulsechain.id,
    query: {
      enabled: !!address,
      staleTime: 60_000,
      refetchOnWindowFocus: false,
      refetchInterval: false,
    },
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [rpcOpen, setRpcOpen] = useState(false);
  const [rpcDraft, setRpcDraft] = useState("");
  const [copied, setCopied] = useState(false);

  const wrongChain = isConnected && chainId !== pulsechain.id;
  const rpcUrls = getPulseRpcUrls();

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 1600);
    return () => window.clearTimeout(t);
  }, [copied]);

  useWalletBarDismiss(rootRef, menuOpen, rpcOpen, setMenuOpen, setRpcOpen);

  const pls =
    balance != null
      ? Number(formatEther(balance.value)).toLocaleString(undefined, {
          maximumFractionDigits: 2,
        })
      : null;

  const lowPls =
    isConnected &&
    !wrongChain &&
    pls != null &&
    Number(pls.replace(/,/g, "")) < 1;

  async function copyAddr() {
    if (!address) return;
    await navigator.clipboard.writeText(address);
    setCopied(true);
  }

  function saveRpc() {
    const url = rpcDraft.trim();
    if (url && !url.startsWith("http")) return;
    setPulseRpcUrl(url || null);
    window.location.reload();
  }

  const uniqueConnectors = useMemo(() => {
    const seen = new Set<string>();
    const usable = connectors.filter((c) => isPulseCapableWallet(c.name));
    const deduped = usable.filter((c) => {
      const key = connectorLabel(c.name).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const hasNamed = deduped.some((c) => !isGenericInjected(c.name));
    if (!hasNamed) return deduped;
    return deduped.filter((c) => !isGenericInjected(c.name));
  }, [connectors]);

  return {
    rootRef,
    address,
    isConnected,
    status,
    connect,
    isPending,
    connectError,
    reset,
    disconnect,
    switchChain,
    switching,
    switchError,
    balLoading,
    menuOpen,
    setMenuOpen,
    rpcOpen,
    setRpcOpen,
    rpcDraft,
    setRpcDraft,
    copied,
    wrongChain,
    rpcUrls,
    pls,
    lowPls,
    copyAddr,
    saveRpc,
    uniqueConnectors,
  };
}
