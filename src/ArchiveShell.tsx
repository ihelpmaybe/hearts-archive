import type { ComponentProps } from "react";
import { DonateFoot } from "./DonateFoot";
import { AppMobileTabbar } from "./AppMobileTabbar";
import { AppRail } from "./AppRail";
import { ArchiveUiProvider, type ArchiveUi } from "./archiveUi";
import { LibraryPage } from "./views/LibraryPage";
import { PostPage } from "./views/PostPage";
import { InstallBanner } from "./InstallBanner";
import { ShowcaseBanner } from "./ShowcaseBanner";
import { APP_VERSION } from "./protocol";

type Tab = "library" | "post";

export type ArchiveShellProps = {
  mobileToolsOpen: boolean;
  galleryFace: boolean;
  studioFace: boolean;
  offline: boolean;
  citeMsg: string | null;
  tab: Tab;
  uiValue: ArchiveUi;
  rail: ComponentProps<typeof AppRail>;
  mobileTab: ComponentProps<typeof AppMobileTabbar>;
};

/** App chrome: banners, rail, provider + views, footer, mobile tab bar. */
export function ArchiveShell({
  mobileToolsOpen,
  galleryFace,
  studioFace,
  offline,
  citeMsg,
  tab,
  uiValue,
  rail,
  mobileTab,
}: ArchiveShellProps) {
  return (
    <div
      className={`app${mobileToolsOpen ? " app--tools-open" : ""}${galleryFace ? " app--gallery" : ""}${studioFace ? " app--studio" : ""}`}
    >
      <a className="skip-link" href="#main">
        Skip to paper
      </a>
      {offline && (
        <p className="offline-banner" role="status">
          You’re offline — local shelf still works; Sync needs a network.
        </p>
      )}
      <ShowcaseBanner />
      <InstallBanner />
      <AppRail {...rail} />

      <ArchiveUiProvider value={uiValue}>
        <main id="main">
          {tab === "library" && <LibraryPage />}
          {tab === "post" && <PostPage />}
        </main>
      </ArchiveUiProvider>

      {citeMsg && (
        <div className="toast" role="status" aria-live="polite">
          {citeMsg}
        </div>
      )}

      <DonateFoot />

      <AppMobileTabbar {...mobileTab} />
      <aside className="app-build" aria-hidden="true">
        v{APP_VERSION}
      </aside>
    </div>
  );
}