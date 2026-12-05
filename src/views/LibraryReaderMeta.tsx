/** Reader byline / contact / live strip — peeled from LibraryReader. */
import type { Hash } from "viem";
import type { FrontBidEntry } from "../archive";
import { displayHandle, telegramUrl, twitterUrl } from "../authorContact";
import { isAddressLike } from "../tipTokens";
import {
  shortAddr,
  formatPostedAt,
  isLabTestDoc,
} from "../uiBits";
import type { LibraryReaderDoc } from "./LibraryReader";

type Props = {
  doc: LibraryReaderDoc;
  likeCounts: Map<string, number>;
  lastManifest: string | null;
  setLastManifest: (v: string | null) => void;
  frontWinner: FrontBidEntry | null;
};

export function LibraryReaderMeta({
  doc,
  likeCounts,
  lastManifest,
  setLastManifest,
  frontWinner,
}: Props) {
  return (
    <>
      <p className="article-byline">
        {isLabTestDoc(doc.from)
          ? "By local test"
          : doc.from
            ? `By ${shortAddr(doc.from)}`
            : "By unknown"}
        {formatPostedAt(doc.postedAt)
          ? ` · ${formatPostedAt(doc.postedAt)}`
          : ""}
        {` · ${likeCounts.get(doc.manifestHash.toLowerCase()) || 0} likes`}
      </p>
      {(doc.telegram || doc.twitter || doc.tipWallet) && (
        <p className="article-contact meta">
          {telegramUrl(doc.telegram) && (
            <a
              href={telegramUrl(doc.telegram)!}
              target="_blank"
              rel="noreferrer"
            >
              TG {displayHandle(doc.telegram)}
            </a>
          )}
          {twitterUrl(doc.twitter) && (
            <a
              href={twitterUrl(doc.twitter)!}
              target="_blank"
              rel="noreferrer"
            >
              X {displayHandle(doc.twitter)}
            </a>
          )}
          {doc.tipWallet && isAddressLike(doc.tipWallet)
            ? ` · tip ${shortAddr(doc.tipWallet)}`
            : ""}
        </p>
      )}
      {lastManifest &&
        doc.manifestHash.toLowerCase() === lastManifest.toLowerCase() && (
          <div className="live-strip reader-live">
            <p className="status ok" style={{ margin: 0 }}>
              {frontWinner?.manifest?.toLowerCase() ===
              (doc.manifestHash as Hash).toLowerCase()
                ? "You’re live · leading A1"
                : "You’re live — not A1 yet. Bid PLS below for the lead."}
            </p>
            <button
              type="button"
              className="ghost"
              onClick={() => setLastManifest(null)}
              title="Dismiss"
            >
              Dismiss
            </button>
          </div>
        )}
    </>
  );
}
