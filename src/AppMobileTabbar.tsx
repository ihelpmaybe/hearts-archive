/** Bottom app tabs — state from parent (App owns routing). */

const PRESS_ZIP =
  "https://github.com/ihelpmaybe/hearts-archive/releases/latest";

type Tab = "library" | "post";

export function AppMobileTabbar(props: {
  tab: Tab;
  mobileToolsOpen: boolean;
  setMobileToolsOpen: (v: boolean | ((o: boolean) => boolean)) => void;
  setWriteMode: (m: "compose" | "preview") => void;
  setTab: (t: Tab) => void;
  closeReader: () => void;
  galleryFace: boolean;
  incomplete: unknown;
  setCiteMsg: (s: string | null) => void;
  browsing: boolean;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => void | Promise<void>;
}) {
  const {
    tab,
    mobileToolsOpen,
    setMobileToolsOpen,
    setWriteMode,
    setTab,
    closeReader,
    galleryFace,
    incomplete,
    setCiteMsg,
    browsing,
    refreshLibrary,
  } = props;

  return (
    <nav className="mobile-tabbar" aria-label="App">
      <button
        type="button"
        className={
          tab === "library" && !mobileToolsOpen
            ? "mobile-tab is-active"
            : "mobile-tab"
        }
        aria-current={
          tab === "library" && !mobileToolsOpen ? "page" : undefined
        }
        onClick={() => {
          setMobileToolsOpen(false);
          setWriteMode("compose");
          setTab("library");
          closeReader();
        }}
      >
        <span className="mobile-tab-ico" aria-hidden="true">
          ▦
        </span>
        <span className="mobile-tab-label">Paper</span>
      </button>
      <button
        type="button"
        className={mobileToolsOpen ? "mobile-tab is-active" : "mobile-tab"}
        aria-pressed={mobileToolsOpen}
        onClick={() => {
          if (tab !== "library") {
            setWriteMode("compose");
            setTab("library");
          }
          setMobileToolsOpen((open) => !open);
        }}
      >
        <span className="mobile-tab-ico" aria-hidden="true">
          ⌕
        </span>
        <span className="mobile-tab-label">Search</span>
      </button>
      <button
        type="button"
        className={tab === "post" ? "mobile-tab is-active" : "mobile-tab"}
        aria-current={tab === "post" ? "page" : undefined}
        aria-label={
          galleryFace
            ? "Download Press ZIP to publish"
            : incomplete
              ? "Write, publish paused"
              : "Write"
        }
        onClick={() => {
          setMobileToolsOpen(false);
          if (galleryFace) {
            setCiteMsg(
              "Peek is read-only — Press ZIP opens to publish on your PC",
            );
            window.open(PRESS_ZIP, "_blank", "noopener,noreferrer");
            return;
          }
          setWriteMode("compose");
          setTab("post");
        }}
      >
        <span className="mobile-tab-ico" aria-hidden="true">
          ✎
        </span>
        <span className="mobile-tab-label">
          {galleryFace ? "Press" : "Write"}
          {incomplete && !galleryFace ? (
            <span className="tab-dot warn" aria-hidden />
          ) : null}
        </span>
        {incomplete && !galleryFace ? (
          <span className="sr-only">Publish paused — open Write to finish</span>
        ) : null}
      </button>
      <button
        type="button"
        className={browsing ? "mobile-tab is-busy" : "mobile-tab"}
        disabled={browsing}
        aria-busy={browsing}
        aria-label={browsing ? "Syncing" : "Sync from Pulse"}
        onClick={() => void refreshLibrary({ mode: "manual" })}
      >
        <span className="mobile-tab-ico" aria-hidden="true">
          ↻
        </span>
        <span className="mobile-tab-label">
          {browsing ? "…" : "Sync"}
        </span>
      </button>
    </nav>
  );
}
