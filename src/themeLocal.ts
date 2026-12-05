/** Local theme packs + ids — peeled from theme.ts */
import type { ThemePack } from "./themeTypes";

const LOCAL_THEMES_KEY = "hearts-archive-themes-local-v1";

export function slugifyThemeId(name: string): string {
  const s = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
  return s || `theme-${Date.now().toString(36)}`;
}

export function listLocalThemes(): ThemePack[] {
  try {
    const raw = localStorage.getItem(LOCAL_THEMES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ThemePack[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((p) => p && typeof p.id === "string" && p.vars);
  } catch {
    return [];
  }
}

export function saveLocalTheme(pack: ThemePack): ThemePack {
  const next: ThemePack = { ...pack, local: true };
  const all = listLocalThemes().filter((p) => p.id !== next.id);
  all.unshift(next);
  localStorage.setItem(LOCAL_THEMES_KEY, JSON.stringify(all.slice(0, 24)));
  return next;
}

export function deleteLocalTheme(id: string) {
  const all = listLocalThemes().filter((p) => p.id !== id);
  localStorage.setItem(LOCAL_THEMES_KEY, JSON.stringify(all));
}

export function getLocalTheme(id: string): ThemePack | null {
  return listLocalThemes().find((p) => p.id === id) || null;
}
