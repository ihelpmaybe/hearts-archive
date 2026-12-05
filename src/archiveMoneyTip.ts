import { pulsechain } from "wagmi/chains";
import { erc20Abi, parseEther, parseUnits } from "viem";
import {
  CUSTOM_TIP_ID,
  TIP_PRESETS,
  isAddressLike,
  rememberTipToken,
} from "./tipTokens";
import type { MoneyHost } from "./archiveMoneyHost";

export async function tipAuthor(h: MoneyHost) {
  if (h.readOnlyFace) {
    h.setTipError("Gallery is read-only — scan the tip QR or use Press/Studio.");
    return;
  }
  if (!h.doc?.from || !h.walletClient || !h.publicClient || !h.address) return;
  if (h.wrongChain) {
    h.setTipError("Wrong network — hit Switch to Pulse.");
    return;
  }
  h.setTipping(true);
  h.setTipError(null);
  h.setTipOk(null);
  try {
    const tipTo =
      h.doc.tipWallet && isAddressLike(h.doc.tipWallet)
        ? (h.doc.tipWallet as `0x${string}`)
        : (h.doc.from as `0x${string}`);
    const to = tipTo;
    const preset = TIP_PRESETS.find((t) => t.id === h.tipTokenId);

    if (h.tipTokenId === "PLS" || (preset && !preset.address)) {
      const value = parseEther(h.tipAmount || "0");
      if (value <= 0n) throw new Error("Enter an amount");
      const hash = h.studioFace
        ? await h.walletClient.sendTransaction({
            account: h.address,
            chain: pulsechain,
            to,
            value,
          })
        : await h.sendTransactionAsync({
            to,
            value,
            chainId: pulsechain.id,
          });
      const receipt = await h.publicClient.waitForTransactionReceipt({ hash });
      if (receipt.status !== "success") throw new Error("Tip reverted");
      h.setTipOk(`Sent ${h.tipAmount} PLS`);
      h.setCiteMsg(`Sent ${h.tipAmount} PLS`);
      return;
    }

    let tokenAddr: `0x${string}`;
    let decimals = preset?.decimals ?? 18;
    let symbol = preset?.symbol || "token";

    if (h.tipTokenId === CUSTOM_TIP_ID) {
      if (!isAddressLike(h.tipCustom)) {
        throw new Error("Paste a token contract 0x…");
      }
      tokenAddr = h.tipCustom.trim() as `0x${string}`;
      try {
        decimals = Number(
          await h.publicClient.readContract({
            address: tokenAddr,
            abi: erc20Abi,
            functionName: "decimals",
          }),
        );
        symbol = (await h.publicClient.readContract({
          address: tokenAddr,
          abi: erc20Abi,
          functionName: "symbol",
        })) as string;
      } catch {
        decimals = 18;
      }
    } else if (preset?.address) {
      tokenAddr = preset.address;
    } else {
      throw new Error("Pick a token");
    }

    const value = parseUnits(h.tipAmount || "0", decimals);
    if (value <= 0n) throw new Error("Enter an amount");
    const hash = await h.walletClient.writeContract({
      address: tokenAddr,
      abi: erc20Abi,
      functionName: "transfer",
      args: [to, value],
      account: h.address,
      chain: pulsechain,
    });
    const receipt = await h.publicClient.waitForTransactionReceipt({ hash });
    if (receipt.status !== "success") throw new Error("Tip reverted");
    h.setRecentTips(rememberTipToken(tokenAddr));
    h.setTipOk(`Sent ${h.tipAmount} ${symbol}`);
    h.setCiteMsg(`Sent ${h.tipAmount} ${symbol}`);
  } catch (e) {
    h.setTipError(e instanceof Error ? e.message : String(e));
  } finally {
    h.setTipping(false);
  }
}
