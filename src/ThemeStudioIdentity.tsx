/** Name + type sections — peeled from ThemeStudio. */
import type { Dispatch, SetStateAction } from "react";
import { FONT_PRESETS, type ThemePack } from "./theme";

type Props = {
  draft: ThemePack;
  setDraft: Dispatch<SetStateAction<ThemePack>>;
  fontPreset: string;
  setFontPreset: (id: string) => void;
  preset: { faces: string };
  setColor: (key: string, value: string) => void;
};

export function ThemeStudioIdentity({
  draft,
  setDraft,
  fontPreset,
  setFontPreset,
  preset,
  setColor,
}: Props) {
  return (
    <>
      <section className="theme-studio-section">
        <h3 className="theme-studio-section-hed">1 · Name</h3>
        <div className="theme-studio-grid theme-studio-grid--identity">
          <label className="theme-studio-field">
            <span>Theme name</span>
            <input
              type="text"
              value={draft.name}
              onChange={(e) =>
                setDraft((d) => ({ ...d, name: e.target.value.slice(0, 40) }))
              }
              maxLength={40}
              placeholder="e.g. Midnight Press"
              autoFocus
            />
          </label>
          <label className="theme-studio-field">
            <span>One-line pitch</span>
            <input
              type="text"
              value={draft.tagline || ""}
              onChange={(e) =>
                setDraft((d) => ({
                  ...d,
                  tagline: e.target.value.slice(0, 60),
                }))
              }
              maxLength={60}
              placeholder="Optional — shown in the theme list"
            />
          </label>
        </div>
      </section>

      <section className="theme-studio-section">
        <h3 className="theme-studio-section-hed">2 · Type</h3>
        <p className="theme-studio-section-blurb">
          Nameplate · headlines · body — pick a set that fits the mood.
        </p>
        <div className="theme-studio-grid theme-studio-grid--type">
          <label className="theme-studio-field">
            <span>Font set</span>
            <select
              value={fontPreset}
              onChange={(e) => setFontPreset(e.target.value)}
              aria-label="Font set"
            >
              {FONT_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <span className="theme-studio-font-hint">{preset.faces}</span>
          </label>
          <label className="theme-studio-field theme-studio-field--narrow">
            <span>Corners</span>
            <select
              value={draft.vars["--radius"] || "0px"}
              onChange={(e) => setColor("--radius", e.target.value)}
            >
              <option value="0px">Sharp</option>
              <option value="8px">Soft</option>
              <option value="14px">Round</option>
            </select>
          </label>
        </div>
      </section>
    </>
  );
}
