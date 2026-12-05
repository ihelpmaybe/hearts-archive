/** Color field groups for Make theme — peeled from ThemeStudio. */
import {
  THEME_COLOR_FIELDS,
  THEME_COLOR_GROUPS,
  type ThemePack,
} from "./theme";
import { toHex } from "./themeColorUtils";

type Props = {
  draft: ThemePack;
  setColor: (key: string, value: string) => void;
};

export function ThemeStudioColors({ draft, setColor }: Props) {
  return (
    <>
      {THEME_COLOR_GROUPS.map((group) => (
        <section key={group.id} className="theme-studio-section">
          <h3 className="theme-studio-section-hed">
            {group.id === "paper"
              ? "3 · Paper"
              : group.id === "ink"
                ? "4 · Ink"
                : group.id === "accent"
                  ? "5 · Accent"
                  : "6 · Status"}
          </h3>
          <p className="theme-studio-section-blurb">{group.blurb}</p>
          <div className="theme-studio-grid">
            {THEME_COLOR_FIELDS.filter((f) => f.group === group.id).map(
              (field) => {
                const raw = draft.vars[field.key] || "#888888";
                const hex = toHex(raw);
                return (
                  <label
                    key={field.key}
                    className="theme-studio-field theme-studio-color"
                    title={field.hint}
                  >
                    <span>{field.label}</span>
                    <span className="theme-studio-color-row">
                      <input
                        type="color"
                        value={hex}
                        onChange={(e) => setColor(field.key, e.target.value)}
                        aria-label={field.label}
                      />
                      <input
                        type="text"
                        value={raw}
                        onChange={(e) => setColor(field.key, e.target.value)}
                        spellCheck={false}
                        aria-label={`${field.label} value`}
                      />
                    </span>
                    <span className="theme-studio-font-hint">{field.hint}</span>
                  </label>
                );
              },
            )}
          </div>
        </section>
      ))}
    </>
  );
}
