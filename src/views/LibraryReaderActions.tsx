import { hasLiked } from "../archive";
import { FrontBidBar } from "../FrontBidBar";
import { MoneyStrip } from "../MoneyStrip";
import { isOpenPrintedDay } from "../editions";
import { LAB_FROM } from "../uiBits";
import { isAddressLike } from "../tipTokens";
import { LibraryReaderTip } from "./LibraryReaderTip";
import type { LibraryReaderActionsProps } from "./LibraryReaderActionsTypes";

export type { LibraryReaderActionsProps } from "./LibraryReaderActionsTypes";

/** Like / tip / A1 bid strip for the open reader. */
export function LibraryReaderActions(p: LibraryReaderActionsProps) {
  const {
    doc,
    address,
    walletUiOff,
    readOnlyFace,
    isConnected,
    wrongChain,
    walletClient,
    publicClient,
    liking,
    likes,
    likeCounts,
    likeDoc,
    likeError,
    tipAmount,
    tipTokenId,
    tipError,
    tipping,
    recentTips,
    setTipAmount,
    setTipTokenId,
    setTipCustom,
    tipAuthor,
    bidForDay,
    frontAmount,
    fronting,
    frontWinner,
    frontError,
    minOpenDay,
    maxOpenDay,
    setBidForDay,
    setEditionDay,
    setFrontAmount,
    buyFrontPage,
  } = p;

  const tipTo =
    doc.tipWallet && isAddressLike(doc.tipWallet) ? doc.tipWallet : doc.from;

  return (
    <MoneyStrip>
      {!readOnlyFace && (
        <div className="reader-actions">
          <button
            type="button"
            className={
              hasLiked(
                likes,
                doc.manifestHash,
                walletUiOff || !address ? LAB_FROM : address,
              )
                ? "primary"
                : "ghost"
            }
            disabled={
              liking ||
              (!walletUiOff &&
                (!isConnected || wrongChain || !walletClient)) ||
              hasLiked(
                likes,
                doc.manifestHash,
                walletUiOff || !address ? LAB_FROM : address,
              )
            }
            onClick={() => void likeDoc()}
            title={
              walletUiOff || !address
                ? "Local test like — not on-chain"
                : "Burns ≥1 PLS to …feed · extra PLS still one like"
            }
          >
            {liking
              ? "…"
              : `Like · 1 PLS · ${likeCounts.get(String(doc.manifestHash).toLowerCase()) || 0}`}
          </button>
          <LibraryReaderTip
            tipTo={tipTo}
            tipAmount={tipAmount}
            tipTokenId={tipTokenId}
            tipError={tipError}
            tipping={tipping}
            recentTips={recentTips}
            setTipAmount={setTipAmount}
            setTipTokenId={setTipTokenId}
            setTipCustom={setTipCustom}
            tipAuthor={tipAuthor}
            readOnlyFace={readOnlyFace}
            isConnected={isConnected}
            wrongChain={wrongChain}
            walletClient={walletClient}
            docFrom={doc.from}
            tipWallet={doc.tipWallet}
          />
        </div>
      )}
      {likeError && <p className="status bad">{likeError}</p>}
      {!readOnlyFace && (isConnected || walletUiOff) && (
        <FrontBidBar
          bidForDay={bidForDay}
          frontAmount={frontAmount}
          fronting={fronting}
          walletUiOff={walletUiOff}
          wrongChain={wrongChain}
          canSend={!!walletClient && !!publicClient && !wrongChain}
          frontWinner={frontWinner}
          docManifest={doc.manifestHash}
          minOpenDay={minOpenDay}
          maxOpenDay={maxOpenDay}
          onDay={(d) => {
            if (!isOpenPrintedDay(d)) return;
            setBidForDay(d);
            setEditionDay(d);
          }}
          onAmount={setFrontAmount}
          onBuy={() => void buyFrontPage()}
        />
      )}
      {frontError && <p className="status bad">{frontError}</p>}
    </MoneyStrip>
  );
}
