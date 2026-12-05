/** Rail write/sync/wallet chrome — peeled from AppRail. */
import { WalletBar } from "./WalletBar";
import { DemoWalletBar } from "./DemoWalletBar";
import { TrezorBar } from "./TrezorBar";
import { ThemePicker } from "./ThemePicker";

type Tab = "library" | "post";

export type AppRailActionsProps = {
  tab: Tab;
  setMobileToolsOpen: (v: boolean | ((o: boolean) => boolean)) => void;
  setWriteMode: (m: "compose" | "preview") => void;
  setTab: (t: Tab) => void;
  setCiteMsg: (s: string | null) => void;
  incomplete: unknown;
  galleryFace: boolean;
  browsing: boolean;
  refreshLibrary: (opts?: { mode?: "manual" | "publish" }) => void | Promise<void>;
  studioFace: boolean;
  walletUiOff: boolean;
  studioAddress: string | null;
  setStudioAddress: (a: string | null) => void;
  setAuthorInput: (v: string) => void;
  deskFace: boolean;
  labOn: boolean;
};

export function AppRailActions(p: AppRailActionsProps) {
  return (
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
  );
}
