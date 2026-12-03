import { WalletBar } from "./WalletBar";
import { DemoWalletBar } from "./DemoWalletBar";
import { TrezorBar } from "./TrezorBar";
import { ThemePicker } from "./ThemePicker";
import { openFaq } from "./FaqPanel";
import { labOpenedViaQuery } from "./labMode";
import { parseRouteHash } from "./protocol";
import type { DatePreset, SearchScope, SearchSort } from "./search";

type Tab = "library" | "post";

/** Left/top chrome: search drawer + write/sync/wallet actions. */
export function AppRail(props: {
  tab: Tab;
  mobileToolsOpen: boolean;
  setMobileToolsOpen: (v: boolean | ((o: boolean) => boolean)) => void;
  filter: string;
  setFilter: (v: string) => void;
  hasActiveSearch: boolean;
  clearSearch: () => void;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
  sortBy: SearchSort;
  setSortBy: (v: SearchSort) => void;
  datePreset: DatePreset;
  setDatePreset: (v: DatePreset) => void;
  scope: SearchScope;
  setScope: (v: SearchScope) => void;
  authorInput: string;
  setAuthorInput: (v: string) => void;
  likesRefreshing: boolean;
  browsing: boolean;
  refreshLikesOnly: () => void | Promise<void>;
  exportBackup: () => void | Promise<void>;
  deskFace: boolean;
  runA1A2Duel: () => void | Promise<void>;
  importBackupFile: (f: File) => void | Promise<void>;
  labOn: boolean;
  onLabToggle: (on: boolean) => void;
  hashInput: string;
  setHashInput: (v: string) => void;
  reading: boolean;
  openShare: (h: `0x${string}`) => void | Promise<void>;
  closeReader: () => void;
  galleryFace: boolean;
  incomplete: unknown;
  setWriteMode: (m: "compose" | "preview") => void;
  setTab: (t: Tab) => void;
  setCiteMsg: (s: string | null) => void;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => void | Promise<void>;
  studioFace: boolean;
  walletUiOff: boolean;
  studioAddress: string | null;
  setStudioAddress: (a: string | null) => void;
}) {
  const p = props;

  return (
    <div className="rail">
      {p.tab === "library" && (
        <details
          className="filters-drawer filters-drawer--rail"
          open={p.mobileToolsOpen}
          onToggle={(e) => {
            p.setMobileToolsOpen(e.currentTarget.open);
          }}
        >
          <summary>Search &amp; tools</summary>
          <div className="filters-body">
            <button
              type="button"
              className="primary mobile-tools-done"
              onClick={() => p.setMobileToolsOpen(false)}
            >
              Done
            </button>
            <input
              className="grow"
              type="text"
              placeholder="Search…"
              value={p.filter}
              onChange={(e) => p.setFilter(e.target.value)}
              spellCheck={false}
              style={{ maxWidth: "100%", flex: "1 1 14rem" }}
            />
            {p.hasActiveSearch && (
              <button type="button" className="ghost" onClick={p.clearSearch}>
                Clear
              </button>
            )}
            <select
              value={p.typeFilter}
              onChange={(e) => p.setTypeFilter(e.target.value)}
              aria-label="Type"
            >
              <option value="text">text</option>
              <option value="all">all (feed)</option>
              <option value="json">json</option>
              <option value="html">html</option>
              <option value="other">other</option>
            </select>
            <select
              value={p.sortBy}
              onChange={(e) => p.setSortBy(e.target.value as SearchSort)}
              aria-label="Sort"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="title">Title</option>
              <option value="author">Author</option>
            </select>
            <select
              value={p.datePreset}
              onChange={(e) => p.setDatePreset(e.target.value as DatePreset)}
              aria-label="Date"
            >
              <option value="all">Any time</option>
              <option value="7d">7d</option>
              <option value="30d">30d</option>
            </select>
            <select
              value={p.scope}
              onChange={(e) => p.setScope(e.target.value as SearchScope)}
              aria-label="Scope"
            >
              <option value="all">All</option>
              <option value="local">Local</option>
            </select>
            <input
              type="text"
              placeholder="Author 0x…"
              value={p.authorInput}
              onChange={(e) => p.setAuthorInput(e.target.value.trim())}
              spellCheck={false}
            />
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
          </div>
        </details>
      )}
      <div className="rail-actions">
        {p.tab === "library" ? (
          !p.galleryFace ? (
            <button
              type="button"
              className="ghost rail-act rail-act--write"
              aria-label={p.incomplete ? "Write, publish paused" : "Write"}
              onClick={() => {
                p.setMobileToolsOpen(false);
                p.setWriteMode("compose");
                p.setTab("post");
              }}
            >
              Write
              {p.incomplete ? (
                <span className="tab-dot warn" aria-hidden />
              ) : null}
            </button>
          ) : (
            <button
              type="button"
              className="ghost rail-act rail-act--write"
              title="Gallery is read-only"
              onClick={() =>
                p.setCiteMsg(
                  "Gallery is read-only — open Press or Studio to publish",
                )
              }
            >
              Write
            </button>
          )
        ) : (
          <button
            type="button"
            className="ghost rail-act rail-act--front"
            onClick={() => {
              p.setWriteMode("compose");
              p.setTab("library");
            }}
          >
            Front page
          </button>
        )}
        <button
          type="button"
          className="ghost rail-act rail-act--sync"
          disabled={p.browsing}
          onClick={() => void p.refreshLibrary({ mode: "manual" })}
        >
          {p.browsing ? "…" : "Sync"}
        </button>
        <span className="rail-act rail-act--chrome">
          <ThemePicker />
        </span>
        {p.galleryFace && (
          <span className="rail-act rail-act--chrome">
            <DemoWalletBar />
          </span>
        )}
        {p.studioFace && !p.walletUiOff && (
          <span className="rail-act rail-act--chrome">
            <TrezorBar
              address={p.studioAddress}
              onConnected={(r) => p.setStudioAddress(r.address)}
              onDisconnect={() => p.setStudioAddress(null)}
            />
          </span>
        )}
        {!p.walletUiOff && !p.galleryFace && !p.studioFace && (
          <span className="rail-act rail-act--chrome">
            <WalletBar
              onUseAsAuthor={(a) => {
                p.setAuthorInput(a);
                p.setTab("library");
              }}
            />
          </span>
        )}
        {p.deskFace && (
          <span
            className="meta rail-lab rail-lab--warn rail-act rail-act--desk"
            title="DEV ONLY — local sandbox. Real app: Releases → hearts-archive-press.zip → START.cmd"
          >
            Desk · DEV ONLY
          </span>
        )}
        {p.galleryFace && (
          <span
            className="meta rail-lab rail-act rail-act--desk"
            title="Showcase peek — tip via QR; Press/Studio ZIP to publish or spend"
          >
            Gallery · showcase
          </span>
        )}
        {p.studioFace && (
          <span
            className="meta rail-lab rail-act rail-act--desk"
            title="Studio — Trezor Connect + Bridge"
          >
            Studio · Trezor
          </span>
        )}
        {!p.deskFace && !p.galleryFace && p.labOn && (
          <span
            className="meta rail-lab rail-act rail-act--desk"
            title="Lab seed on — wallet chrome off until you uncheck Lab"
          >
            Lab · wallet off
          </span>
        )}
      </div>
    </div>
  );
}
