import { TypeCutPicture } from "../TypeCutPicture";
import { SoftHeld, shortAddr } from "../uiBits";
import { displayHandle, telegramUrl, twitterUrl } from "../authorContact";
import { softMuteHit } from "../softMute";
import { isAddressLike } from "../tipTokens";

export type PostWritePreviewProps = {
  title: string;
  summary: string;
  pictureText: string;
  bodyText: string;
  telegram: string;
  twitter: string;
  tipWallet: string;
  address?: string;
  prepared: { sha256?: string } | null;
  publishing: boolean;
  chunks: { status: string }[];
  pubError: string | null;
  walletUiOff: boolean;
  isConnected: boolean;
  setWriteMode: (m: "compose" | "preview") => void;
  clickPublish: () => void;
};

/** Local Write → Preview faces (A1 + inside + full article). */
export function PostWritePreview(p: PostWritePreviewProps) {
  const {
    title,
    summary,
    pictureText,
    bodyText,
    telegram,
    twitter,
    tipWallet,
    address,
    prepared,
    publishing,
    chunks,
    pubError,
    walletUiOff,
    isConnected,
    setWriteMode,
    clickPublish,
  } = p;

  return (
    <div className="write-preview">
      <div className="preview-local-banner">
        <p className="meta" style={{ margin: 0 }}>
          Preview — A1 lead, inside card, and full article. Nothing on-chain yet.
        </p>
        <div className="row wrap" style={{ margin: 0 }}>
          <button
            type="button"
            className="ghost"
            onClick={() => setWriteMode("compose")}
          >
            Edit
          </button>
          <button
            type="button"
            className="primary"
            disabled={!prepared || publishing}
            onClick={() => clickPublish()}
            title={
              walletUiOff || !isConnected
                ? "Local test — front page, not on-chain"
                : undefined
            }
          >
            {publishing
              ? chunks.length
                ? `${chunks.filter((c) => c.status === "done").length}/${chunks.length}…`
                : "Signing…"
              : "Publish"}
          </button>
        </div>
      </div>
      {pubError && <p className="status bad">{pubError}</p>}
      <div className="write-preview-faces">
        <section className="write-preview-face write-preview-face--a1">
          <p className="side-label">If you win A1</p>
          <div className="broadsheet write-preview-mock">
            <div className="a1-banner" role="presentation">
              <span className="a1-hed">{title.trim() || "(untitled)"}</span>
              {summary.trim() ? (
                <span className="a1-dek">{summary.trim()}</span>
              ) : null}
            </div>
            {pictureText.trim() ? (
              <div className="a1-cut" role="presentation">
                <TypeCutPicture text={pictureText} className="a1-cut-pic" />
              </div>
            ) : null}
            <p className="a1-byline">
              By {address ? shortAddr(address) : "you"}
              {" · A1 preview · Continued inside →"}
            </p>
          </div>
        </section>
        <section className="write-preview-face write-preview-face--inside">
          <p className="side-label">If you don’t get A1</p>
          <div className="a1-col write-preview-mock">
            <div className="story-item lead-col" role="presentation">
              <span className="a1-col-hed">{title.trim() || "(untitled)"}</span>
              {summary.trim() ? (
                <span className="story-dek">{summary.trim()}</span>
              ) : null}
              <span className="story-meta">
                {address ? shortAddr(address) : "you"} · inside card
              </span>
            </div>
          </div>
          <p className="meta write-preview-note">
            Column / brief face — no A1 banner, picture stays inside the full
            article.
          </p>
        </section>
      </div>
      <article className="article article-preview">
        <p className="side-label">Full article</p>
        <h2 className="doc-title">{title.trim() || "(untitled)"}</h2>
        <p className="article-byline">Local preview · not published</p>
        {summary.trim() ? (
          <p className="a1-dek write-preview-dek">{summary.trim()}</p>
        ) : null}
        {(telegram.trim() || twitter.trim() || tipWallet.trim()) && (
          <p className="article-contact meta">
            {telegramUrl(telegram) && (
              <a
                href={telegramUrl(telegram)!}
                target="_blank"
                rel="noreferrer"
              >
                TG {displayHandle(telegram)}
              </a>
            )}
            {twitterUrl(twitter) && (
              <a href={twitterUrl(twitter)!} target="_blank" rel="noreferrer">
                X {displayHandle(twitter)}
              </a>
            )}
            {tipWallet.trim() && isAddressLike(tipWallet.trim())
              ? ` · tip ${shortAddr(tipWallet.trim())}`
              : ""}
          </p>
        )}
        <SoftHeld hit={softMuteHit(title, pictureText, bodyText)} label="Read anyway">
          <div className="article-stack">
            {pictureText.trim() ? (
              <TypeCutPicture text={pictureText} className="article-picture" />
            ) : null}
            {bodyText.trim() || !pictureText.trim() ? (
              <pre className="article-body">{bodyText}</pre>
            ) : null}
          </div>
        </SoftHeld>
      </article>
    </div>
  );
}
