/** Likes / backup / lab / hash / FAQ — peeled from AppRailSearch. */
import { openFaq } from "./FaqPanel";
import { labOpenedViaQuery } from "./labMode";
import { parseRouteHash } from "./protocol";
import type { AppRailSearchProps } from "./AppRailSearch";

export function AppRailSearchTools(p: AppRailSearchProps) {
  return (
    <>
      <button
        type="button"
        className="ghost"
        disabled={p.likesRefreshing || p.browsing}
        onClick={() => void p.refreshLikesOnly()}
      >
        {p.likesRefreshing ? "…" : "Likes"}
      </button>
      <button
        type="button"
        className="ghost"
        onClick={() => void p.exportBackup()}
      >
        Export
      </button>
      {p.deskFace && (
        <button
          type="button"
          className="ghost"
          title="Local sim: two stories outbid — A1 flips, loser becomes A2"
          onClick={() => void p.runA1A2Duel()}
        >
          Sim A1/A2 duel
        </button>
      )}
      <label className="ghost file-btn" title="Import backup JSON">
        Import
        <input
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void p.importBackupFile(f);
          }}
        />
      </label>
      {(p.deskFace || p.labOn || labOpenedViaQuery()) && (
        <label
          className="check"
          title="Demo seed only — not live …feed. Prefer ?lab=1 on Press."
        >
          <input
            type="checkbox"
            checked={p.labOn}
            onChange={(e) => p.onLabToggle(e.target.checked)}
          />
          Lab seed (demo)
        </label>
      )}
      <details className="hash-open" style={{ width: "100%" }}>
        <summary>Open by link</summary>
        <div className="row">
          <input
            type="text"
            placeholder="Paste 0x… or #/369/0x…"
            value={p.hashInput}
            onChange={(e) => p.setHashInput(e.target.value.trim())}
            onKeyDown={(e) => {
              if (e.key !== "Enter") return;
              const h = parseRouteHash(p.hashInput);
              if (h && !p.reading) void p.openShare(h as `0x${string}`);
            }}
            spellCheck={false}
          />
          <button
            type="button"
            className="primary"
            disabled={p.reading || !parseRouteHash(p.hashInput)}
            onClick={() => {
              const h = parseRouteHash(p.hashInput);
              if (h) void p.openShare(h as `0x${string}`);
            }}
          >
            {p.reading ? "…" : "Open"}
          </button>
        </div>
      </details>
      <button
        type="button"
        className="ghost"
        onClick={() => {
          p.setMobileToolsOpen(false);
          p.closeReader();
          requestAnimationFrame(() => openFaq());
        }}
      >
        FAQ
      </button>
    </>
  );
}
