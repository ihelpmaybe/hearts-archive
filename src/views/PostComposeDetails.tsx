/** Details + live strip — peeled from PostComposeSide. */
import { LANG_OPTIONS, LICENSE_OPTIONS, withCurrentOption } from "../metaOptions";
import { SCAN_TX } from "../protocol";
import type { PostComposeFormProps } from "./PostComposeForm";

export function PostComposeDetails(p: PostComposeFormProps) {
  return (
    <>
      <div className="post-side-card post-meta-card">
        <p className="side-label">Details</p>
        <p className="meta post-meta-lead">
          Optional — helps readers find and tip you.
        </p>
        <label className="post-meta-field">
          <span>Summary</span>
          <input
            type="text"
            placeholder="One-line dek · max 80"
            maxLength={80}
            value={p.summary}
            onChange={(e) => p.setSummary(e.target.value)}
          />
          <span className="post-meta-hint">
            {p.summary.length}/80 · A1 one-liner only
          </span>
        </label>
        <label className="post-meta-field">
          <span>Tags</span>
          <input
            type="text"
            placeholder="hex, news  or  #hex #news"
            value={p.tagsRaw}
            onChange={(e) => p.setTagsRaw(e.target.value)}
          />
          <span className="post-meta-hint">Comma or # — both fine</span>
        </label>
        <div className="post-meta-row">
          <label className="post-meta-field">
            <span>Language</span>
            <select
              value={p.lang}
              onChange={(e) => p.setLang(e.target.value)}
            >
              {withCurrentOption(LANG_OPTIONS, p.lang).map((o) => (
                <option key={o.value || "lang-empty"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          <label className="post-meta-field">
            <span>License</span>
            <select
              value={p.license}
              onChange={(e) => p.setLicense(e.target.value)}
            >
              {withCurrentOption(LICENSE_OPTIONS, p.license).map((o) => (
                <option key={o.value || "lic-empty"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="post-meta-field">
          <span>Telegram</span>
          <input
            type="text"
            placeholder="@handle"
            value={p.telegram}
            onChange={(e) => p.setTelegram(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <label className="post-meta-field">
          <span>Twitter / X</span>
          <input
            type="text"
            placeholder="@handle"
            value={p.twitter}
            onChange={(e) => p.setTwitter(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
        </label>
        <label className="post-meta-field">
          <span>Tip wallet</span>
          <input
            type="text"
            placeholder="0x… (optional — else your publish address)"
            value={p.tipWallet}
            onChange={(e) => p.setTipWallet(e.target.value.trim())}
            spellCheck={false}
          />
        </label>
        <label className="post-meta-field">
          <span>Replaces</span>
          <input
            type="text"
            placeholder="0x… prior story (series)"
            value={p.replaces}
            onChange={(e) => p.setReplaces(e.target.value.trim())}
            spellCheck={false}
          />
        </label>
      </div>
      {p.lastManifest && (
        <div className="live-strip post-side-card">
          <p className="status ok" style={{ margin: 0 }}>
            You’re live
          </p>
          <button
            type="button"
            className="primary"
            onClick={() => {
              p.setWriteMode("compose");
              p.setTab("library");
              void p.load(p.lastManifest!);
            }}
          >
            Open full article
          </button>
          <a
            className="ghost link-btn"
            href={SCAN_TX(p.lastManifest)}
            target="_blank"
            rel="noreferrer"
            title={p.lastManifest}
          >
            Tx
          </a>
        </div>
      )}
      {p.chunks.length > 0 && (
        <div className="chunks">
          {p.chunks.map((c) => (
            <div key={c.index} className={`chip ${c.status}`}>
              {c.index + 1}/{c.total} {c.status}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
