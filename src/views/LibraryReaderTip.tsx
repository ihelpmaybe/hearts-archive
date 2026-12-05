/** Tip controls + QR — peeled from LibraryReaderActions. */
import { TipQr } from "../TipQr";
import {
  CUSTOM_TIP_ID,
  TIP_PRESETS,
  isAddressLike,
} from "../tipTokens";
import { shortAddr } from "../uiBits";

type Props = {
  tipTo: string | undefined;
  tipAmount: string;
  tipTokenId: string;
  tipError: string | null;
  tipping: boolean;
  recentTips: string[];
  setTipAmount: (v: string) => void;
  setTipTokenId: (v: string) => void;
  setTipCustom: (v: string) => void;
  tipAuthor: () => void | Promise<void>;
  readOnlyFace: boolean;
  isConnected: boolean;
  wrongChain: boolean;
  walletClient: unknown;
  docFrom?: string;
  tipWallet?: string;
};

export function LibraryReaderTip({
  tipTo,
  tipAmount,
  tipTokenId,
  tipError,
  tipping,
  recentTips,
  setTipAmount,
  setTipTokenId,
  setTipCustom,
  tipAuthor,
  readOnlyFace,
  isConnected,
  wrongChain,
  walletClient,
  docFrom,
  tipWallet,
}: Props) {
  return (
    <>
      {docFrom && isConnected && (
        <>
          <input
            type="text"
            value={tipAmount}
            onChange={(e) => setTipAmount(e.target.value)}
            aria-label="Tip amount"
            placeholder="Amt"
            style={{ maxWidth: "4.5rem" }}
          />
          <select
            value={tipTokenId}
            onChange={(e) => {
              const v = e.target.value;
              if (v.startsWith("recent:")) {
                setTipTokenId(CUSTOM_TIP_ID);
                setTipCustom(v.slice("recent:".length));
                return;
              }
              setTipTokenId(v);
            }}
            aria-label="Tip token"
          >
            {TIP_PRESETS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.symbol}
              </option>
            ))}
            {recentTips.map((a) => (
              <option key={a} value={`recent:${a}`}>
                Recent {shortAddr(a)}
              </option>
            ))}
            <option value={CUSTOM_TIP_ID}>Custom…</option>
          </select>
          <button
            type="button"
            className="ghost"
            disabled={wrongChain || tipping || !walletClient}
            onClick={() => void tipAuthor()}
            title="Tip the writer any Pulse asset — publish/A1 stay PLS-only"
          >
            {tipping ? "…" : "Tip"}
          </button>
        </>
      )}
      {tipTo && isAddressLike(tipTo) && (
        <TipQr
          tipTo={tipTo}
          amountPls={
            !readOnlyFace && tipTokenId === "PLS" ? tipAmount : undefined
          }
          label={readOnlyFace ? "Scan to tip (Gallery)" : "Scan to tip"}
        />
      )}
      {docFrom && isConnected && !readOnlyFace && (
        <p className="meta tip-to-hint">
          Tip goes to {shortAddr(tipTo || docFrom)}
          {tipWallet && isAddressLike(tipWallet)
            ? " (story tip wallet)"
            : " (author)"}{" "}
          — check that address in your wallet popup
        </p>
      )}
      {tipError && <p className="status bad">{tipError}</p>}
    </>
  );
}
