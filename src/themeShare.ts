/** Theme download + GitHub submit URL — peeled from theme.ts */
import type { ThemePack } from "./themeTypes";

/** GitHub issue for community theme drops (same pack JSON). */
export const THEME_SUBMIT_REPO =
  "https://github.com/ihelpmaybe/hearts-archive/issues/new";

export function downloadThemePack(pack: ThemePack) {
  const clean: ThemePack = {
    id: pack.id,
    name: pack.name,
    tagline: pack.tagline,
    eyebrow: pack.eyebrow,
    swatch: pack.swatch,
    fonts: pack.fonts,
    vars: pack.vars,
  };
  const blob = new Blob([JSON.stringify(clean, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${pack.id || "theme"}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function themeSubmitUrl(pack: ThemePack): string {
  const title = `Theme: ${pack.name}`;
  const body = [
    `I'd like to submit a theme for Heart's Archive.`,
    "",
    `**Name:** ${pack.name}`,
    `**Tagline:** ${pack.tagline || "—"}`,
    `**Id:** \`${pack.id}\``,
    "",
    "A `.json` pack was downloaded from Make theme — happy to attach it here or paste below.",
    "",
    "<details><summary>Pack JSON</summary>",
    "",
    "```json",
    JSON.stringify(
      {
        id: pack.id,
        name: pack.name,
        tagline: pack.tagline,
        eyebrow: pack.eyebrow,
        swatch: pack.swatch,
        fonts: pack.fonts,
        vars: pack.vars,
      },
      null,
      2,
    ),
    "```",
    "",
    "</details>",
  ].join("\n");
  const u = new URL(THEME_SUBMIT_REPO);
  u.searchParams.set("title", title);
  u.searchParams.set("body", body.slice(0, 5500));
  return u.toString();
}
