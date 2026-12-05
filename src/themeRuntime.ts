/** Fetch / apply / snapshot themes — peeled from theme.ts */
import type { ThemePack } from "./themeTypes";
import { THEME_COLOR_KEYS } from "./themeColorFields";
import { getLocalTheme, slugifyThemeId } from "./themeLocal";
import {
  fetchThemeIndex,
  fetchThemePack,
  listThemeSummaries,
  resolveThemePack,
} from "./themeRuntimeFetch";

export {
  fetchThemeIndex,
  fetchThemePack,
  listThemeSummaries,
  resolveThemePack,
};

const FONT_LINK_ID = "ha-theme-fonts";
/** v5 — display: Venus · Light · Dark · Pulse (ids: venus/press/operator/pulse). */
const STORAGE_KEY = "hearts-archive-theme-v5";

export function getStoredThemeId(fallback = "venus"): string {
  try {
    return (
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem("hearts-archive-theme-v4") ||
      fallback
    );
  } catch {
    return fallback;
  }
}

export function storeThemeId(id: string) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* */
  }
}

function ensureGoogleFont(google?: string) {
  const existing = document.getElementById(FONT_LINK_ID);
  if (!google) {
    existing?.remove();
    return;
  }
  const href = `https://fonts.googleapis.com/css2?family=${google}&display=swap`;
  if (existing instanceof HTMLLinkElement) {
    if (existing.href !== href) existing.href = href;
    return;
  }
  const link = document.createElement("link");
  link.id = FONT_LINK_ID;
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

/** Apply pack to <html> via data-theme + CSS custom properties. */
export function applyThemePack(pack: ThemePack) {
  const root = document.documentElement;
  root.setAttribute("data-theme", pack.id);
  for (const [key, value] of Object.entries(pack.vars || {})) {
    if (!key.startsWith("--")) continue;
    root.style.setProperty(key, value);
  }
  if (pack.vars["--font-body"]) {
    root.style.setProperty("font-family", pack.vars["--font-body"]);
  }
  ensureGoogleFont(pack.fonts?.google);
  storeThemeId(pack.id);
}

/** Snapshot current CSS vars into a starter pack. */
export function snapshotThemeFromDom(base?: Partial<ThemePack>): ThemePack {
  const cs = getComputedStyle(document.documentElement);
  const vars: Record<string, string> = {};
  for (const key of THEME_COLOR_KEYS) {
    const v = cs.getPropertyValue(key).trim();
    if (v) vars[key] = v.startsWith("#") || v.startsWith("rgb") ? v : v;
  }
  if (!vars["--line-soft"] && vars["--line"]) {
    vars["--line-soft"] = vars["--line"];
  }
  vars["--bg-glow"] = cs.getPropertyValue("--bg-glow").trim() || "none";
  vars["--line-soft"] =
    cs.getPropertyValue("--line-soft").trim() || "rgba(0,0,0,0.18)";
  vars["--accent-dim"] =
    cs.getPropertyValue("--accent-dim").trim() || vars["--panel-2"] || "#222";
  vars["--radius"] = cs.getPropertyValue("--radius").trim() || "0px";
  for (const fk of [
    "--font-display",
    "--font-body",
    "--font-ui",
    "--font-nameplate",
  ]) {
    const v = cs.getPropertyValue(fk).trim();
    if (v) vars[fk] = v;
  }
  const name = base?.name || "My theme";
  const id = base?.id || slugifyThemeId(name);
  return {
    id,
    name,
    tagline: base?.tagline || "Custom · local",
    eyebrow: base?.eyebrow || `Heart’s Archive · ${name}`,
    swatch: vars["--accent"] || "#888888",
    fonts: base?.fonts,
    vars: { ...vars, ...(base?.vars || {}) },
    local: true,
  };
}

export async function loadAndApplyTheme(id?: string): Promise<ThemePack> {
  const index = await fetchThemeIndex().catch(() => ({
    default: "venus",
    packs: ["venus"],
  }));
  const wanted = id || getStoredThemeId(index.default || "venus");
  const local = getLocalTheme(wanted);
  if (local) {
    applyThemePack(local);
    return local;
  }
  const pick = index.packs.includes(wanted)
    ? wanted
    : index.default || index.packs[0] || "venus";
  const pack = await fetchThemePack(pick);
  applyThemePack(pack);
  return pack;
}
