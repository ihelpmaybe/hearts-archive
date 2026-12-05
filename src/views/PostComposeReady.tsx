/** Ready card — peeled from PostComposeSide. */
import { isOpenPrintedDay } from "../editions";
import { MAX_PUBLISH_BYTES } from "../protocol";
import type { PostComposeFormProps } from "./PostComposeForm";

export function PostComposeReady(p: PostComposeFormProps) {
  return (
    <div className="post-side-card">
      <p className="side-label">Ready</p>
      {p.prepared ? (
        <ul className="side-stats">
          <li>{(p.prepared.originalBytes / 1024).toFixed(1)} KB</li>
          <li>
            {p.prepared.encoding === "gzip"
              ? `gz −${p.prepared.savedPct}%`
              : "raw"}
          </li>
          <li>{p.prepared.parts.length + 1} txs</li>
          <li>cap {MAX_PUBLISH_BYTES / 1024} KB</li>
        </ul>
      ) : (
        <p className="meta">
          {p.gasHint && !p.prepared
            ? p.gasHint
            : "Type some text (under cap)."}
        </p>
      )}
      {p.gasHint && p.prepared && <p className="meta">{p.gasHint}</p>}
      {p.shortFunds && p.prepared && (
        <p className="status bad">
          Not enough PLS for gas — add PLS or shorten the post.
        </p>
      )}
      <label className="post-meta-field">
        <span>Open edition</span>
        <input
          type="date"
          value={p.bidForDay}
          min={p.minOpenDay}
          max={p.maxOpenDay}
          onChange={(e) => {
            const d = e.target.value;
            if (!isOpenPrintedDay(d)) return;
            p.setBidForDay(d);
          }}
          aria-label="Which open paper to publish into"
        />
      </label>
      <div className="post-actions">
        <button
          type="button"
          className="ghost"
          disabled={!p.publishSource}
          onClick={() => p.previewLocalPost()}
          title="Local look only — does not publish on-chain"
        >
          Preview
        </button>
        <button
          type="button"
          className="primary"
          disabled={!p.prepared || p.publishing}
          onClick={() => p.clickPublish()}
          title={
            p.walletUiOff || !p.isConnected
              ? "Local test — front page, not on-chain"
              : undefined
          }
        >
          {p.publishing
            ? p.chunks.length
              ? `${p.chunks.filter((c) => c.status === "done").length}/${p.chunks.length}…`
              : "Signing…"
            : "Publish"}
        </button>
        {p.canRetry && (
          <button
            type="button"
            disabled={p.publishing || !p.walletClient}
            onClick={() => void p.runPublish(true)}
          >
            Retry
          </button>
        )}
        <button
          type="button"
          className="ghost"
          onClick={() => p.resetCompose()}
        >
          Clear
        </button>
      </div>
      <p className="meta a1-price-hint">{p.a1PriceHint}</p>
      <p className="meta">
        Preview = faces only. Desk = DEV sandbox. Real app = Releases → Press
        ZIP → START.cmd (no Node).
      </p>
      {p.wrongChain && p.isConnected && (
        <p className="status bad">
          Wrong network — open the Pulse wallet chip → Switch to Pulse.
        </p>
      )}
      {p.pubError && <p className="status bad">{p.pubError}</p>}
    </div>
  );
}
