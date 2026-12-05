import type { Hash } from "viem";
import type { FrontBidEntry } from "../archive";
import { SCAN_TX } from "../protocol";
import { Preview } from "../uiBits";
import { LibraryReaderActions } from "./LibraryReaderActions";
import { LibraryReaderMeta } from "./LibraryReaderMeta";

export type LibraryReaderDoc = {
  manifestHash: Hash | string;
  title?: string;
  from?: string;
  postedAt?: number;
  telegram?: string;
  twitter?: string;
  tipWallet?: string;
  objectUrl: string;
  mimeType: string;
};

export type LibraryReaderProps = {
  doc: LibraryReaderDoc | null | undefined;
  reading: boolean;
  readError: string | null;
  closeReader: () => void;
  likeCounts: Map<string, number>;
  lastManifest: string | null;
  setLastManifest: (v: string | null) => void;
  frontWinner: FrontBidEntry | null;
  copyCite: () => void | Promise<void>;
  copyLink: () => void | Promise<void>;
  address?: string;
  walletUiOff: boolean;
  readOnlyFace: boolean;
  isConnected: boolean;
  wrongChain: boolean;
  walletClient: unknown;
  publicClient: unknown;
  liking: boolean;
  likes: Parameters<typeof LibraryReaderActions>[0]["likes"];
  likeDoc: () => void | Promise<void>;
  likeError: string | null;
  tipAmount: string;
  tipTokenId: string;
  tipError: string | null;
  tipping: boolean;
  recentTips: string[];
  setTipAmount: (v: string) => void;
  setTipTokenId: (v: string) => void;
  setTipCustom: (v: string) => void;
  tipAuthor: () => void | Promise<void>;
  bidForDay: string;
  frontAmount: string;
  fronting: boolean;
  frontError: string | null;
  minOpenDay: string;
  maxOpenDay: string;
  setBidForDay: (d: string) => void;
  setEditionDay: (d: string) => void;
  setFrontAmount: (v: string) => void;
  buyFrontPage: () => void | Promise<void>;
};

/** Interior full-article reader — peels out of LibraryPage. */
export function LibraryReader(p: LibraryReaderProps) {
  const { doc, reading, readError, closeReader } = p;

  return (
    <div className="interior">
      <button
        type="button"
        className="interior-back"
        onClick={() => closeReader()}
      >
        ← Front page
      </button>
      {readError && (
        <div className="status-block bad">
          <p className="status bad">{readError}</p>
        </div>
      )}
      {reading && !doc && <p className="meta">Loading from Pulse…</p>}
      {doc && (
        <article className="article article-full">
          <p className="side-label">Full article</p>
          <h2 className="doc-title">{doc.title || "(untitled)"}</h2>
          <LibraryReaderMeta
            doc={doc}
            likeCounts={p.likeCounts}
            lastManifest={p.lastManifest}
            setLastManifest={p.setLastManifest}
            frontWinner={p.frontWinner}
          />
          <LibraryReaderActions
            doc={doc}
            address={p.address}
            walletUiOff={p.walletUiOff}
            readOnlyFace={p.readOnlyFace}
            isConnected={p.isConnected}
            wrongChain={p.wrongChain}
            walletClient={p.walletClient}
            publicClient={p.publicClient}
            liking={p.liking}
            likes={p.likes}
            likeCounts={p.likeCounts}
            likeDoc={p.likeDoc}
            likeError={p.likeError}
            tipAmount={p.tipAmount}
            tipTokenId={p.tipTokenId}
            tipError={p.tipError}
            tipping={p.tipping}
            recentTips={p.recentTips}
            setTipAmount={p.setTipAmount}
            setTipTokenId={p.setTipTokenId}
            setTipCustom={p.setTipCustom}
            tipAuthor={p.tipAuthor}
            bidForDay={p.bidForDay}
            frontAmount={p.frontAmount}
            fronting={p.fronting}
            frontWinner={p.frontWinner}
            frontError={p.frontError}
            minOpenDay={p.minOpenDay}
            maxOpenDay={p.maxOpenDay}
            setBidForDay={p.setBidForDay}
            setEditionDay={p.setEditionDay}
            setFrontAmount={p.setFrontAmount}
            buyFrontPage={p.buyFrontPage}
          />
          <details className="more reader-more">
            <summary>Cite &amp; tools</summary>
            <div className="row wrap">
              <a
                href={doc.objectUrl}
                download={`pulse-doc-${doc.manifestHash.slice(2, 10)}`}
              >
                <button type="button" className="ghost">
                  Save
                </button>
              </a>
              <button
                type="button"
                className="ghost"
                onClick={() => void p.copyCite()}
              >
                Cite
              </button>
              <button
                type="button"
                className="ghost"
                onClick={() => void p.copyLink()}
              >
                Share
              </button>
              <a
                href={SCAN_TX(doc.manifestHash as Hash)}
                target="_blank"
                rel="noreferrer"
                className="ghost link-btn"
              >
                Tx
              </a>
            </div>
          </details>
          <div className="preview">
            <Preview doc={doc} />
          </div>
        </article>
      )}
    </div>
  );
}
