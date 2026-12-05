/** Studio vs injected wallet session — peeled from App. */
import { useMemo, useState } from "react";
import {
  useAccount,
  useBalance,
  usePublicClient,
  useSendTransaction,
  useWalletClient,
} from "wagmi";
import { pulsechain } from "wagmi/chains";
import { createStudioWalletClient } from "./trezor/studioWallet";

export function useArchiveSessionWallet(studioFace: boolean) {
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

  return {
    address,
    isConnected,
    chainId,
    publicClient,
    walletClient,
    sendTransactionAsync,
    studioAddress,
    setStudioAddress,
    wrongChainInjected,
    plsBalance,
  };
}
