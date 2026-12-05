import { useEffect, useMemo, useState } from "react";
import {
  applyThemePack,
  deleteLocalTheme,
  downloadThemePack,
  FONT_PRESETS,
  getLocalTheme,
  saveLocalTheme,
  slugifyThemeId,
  snapshotThemeFromDom,
  themeSubmitUrl,
  type ThemePack,
} from "./theme";
import { softLineFrom } from "./themeColorUtils";
import { ThemeStudioColors } from "./ThemeStudioColors";
import { ThemeStudioIdentity } from "./ThemeStudioIdentity";



type Props = {
  onClose: () => void;
  onSaved: (pack: ThemePack) => void;
  restorePack?: ThemePack | null;
};

export function ThemeStudio({ onClose, onSaved, restorePack }: Props) {
  const [draft, setDraft] = useState<ThemePack>(() =>
    snapshotThemeFromDom({
      name: "",
      tagline: "",
    }),
  );
  const [fontPreset, setFontPreset] = useState("newsprint");
  const [note, setNote] = useState<string | null>(null);

  const nameOk = draft.name.trim().length >= 2;
  const preset = FONT_PRESETS.find((p) => p.id === fontPreset) || FONT_PRESETS[0]!;

  const pack = useMemo(() => {
    const name = draft.name.trim() || "Untitled theme";
    const id = slugifyThemeId(name);
    const accent = draft.vars["--accent"] || "#888888";
    const line = draft.vars["--line"] || "#444444";
    return {
      ...draft,
      id,
      name,
      tagline: (draft.tagline || "").trim() || `${name} · community`,
      swatch: accent,
      eyebrow: `Heart’s Archive · ${name}`,
      fonts: preset.fonts,
      vars: {
        ...draft.vars,
        ...preset.vars,
        "--accent": accent,
        "--accent-hot": draft.vars["--accent-hot"] || accent,
        "--accent-dim": draft.vars["--panel-2"] || draft.vars["--panel"] || "#222",
        "--line-soft": softLineFrom(line),
        "--bg-glow": draft.vars["--bg-glow"] || "none",
        "--radius": draft.vars["--radius"] || "0px",
      },
      local: true,
    } satisfies ThemePack;
  }, [draft, preset]);

  useEffect(() => {
    applyThemePack(pack);
  }, [pack]);

  function setColor(key: string, value: string) {
    setDraft((d) => ({
      ...d,
      vars: { ...d.vars, [key]: value },
    }));
  }

  function save() {
    if (!nameOk) {
      setNote("Give it a name first");
      return;
    }
    const saved = saveLocalTheme(pack);
    applyThemePack(saved);
    onSaved(saved);
    setNote("Saved in this browser — pick it from the theme list anytime");
  }

  function download() {
    if (!nameOk) {
      setNote("Give it a name first");
      return;
    }
    downloadThemePack(pack);
    setNote(`Saved file: ${pack.id}.json`);
  }

  function submit() {
    if (!nameOk) {
      setNote("Give it a name first");
      return;
    }
    downloadThemePack(pack);
    window.open(themeSubmitUrl(pack), "_blank", "noopener,noreferrer");
    setNote("Pack downloaded · GitHub opened — attach the file and send");
  }

  function remove() {
    if (!getLocalTheme(pack.id)) return;
    deleteLocalTheme(pack.id);
    if (restorePack) applyThemePack(restorePack);
    onSaved(restorePack || pack);
    onClose();
  }

  function cancel() {
    if (restorePack) applyThemePack(restorePack);
    onClose();
  }

  return (
    <div className="theme-studio" role="dialog" aria-label="Make a theme">
      <div className="theme-studio-head">
        <div className="theme-studio-titleblock">
          <strong>Make a theme</strong>
          <p className="theme-studio-lede">
            Changes show live on the paper behind this panel. When it looks right:
            keep it here, download the pack, or send it in for the public list.
          </p>
        </div>
        <button type="button" className="ghost" onClick={cancel}>
          Close
        </button>
      </div>

      <ThemeStudioIdentity
        draft={draft}
        setDraft={setDraft}
        fontPreset={fontPreset}
        setFontPreset={setFontPreset}
        preset={preset}
        setColor={setColor}
      />

      <ThemeStudioColors draft={draft} setColor={setColor} />

      <div className="theme-studio-actions">
        <button
          type="button"
          className="primary"
          onClick={save}
          disabled={!nameOk}
        >
          Keep on this browser
        </button>
        <button
          type="button"
          className="ghost"
          onClick={download}
          disabled={!nameOk}
        >
          Download pack
        </button>
        <button
          type="button"
          className="ghost"
          onClick={submit}
          disabled={!nameOk}
          title="Downloads the pack and opens a GitHub theme request"
        >
          Send for the public list
        </button>
        {!!getLocalTheme(pack.id) && (
          <button type="button" className="ghost" onClick={remove}>
            Remove local copy
          </button>
        )}
        {note && <span className="theme-studio-note">{note}</span>}
      </div>
    </div>
  );
}
