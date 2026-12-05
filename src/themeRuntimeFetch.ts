/** Theme fetch / list / resolve — peeled from themeRuntime. */
import { publicUrl } from "./publicUrl";
import type { ThemePack, ThemeIndex } from "./themeTypes";
import { getLocalTheme, listLocalThemes } from "./themeLocal";

export async function fetchThemeIndex(): Promise<ThemeIndex> {
  const res = await fetch(`${publicUrl("themes/index.json")}?ts=${Date.now()}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`theme index ${res.status}`);
  return (await res.json()) as ThemeIndex;
}

export async function fetchThemePack(id: string): Promise<ThemePack> {
  const res = await fetch(
    `${publicUrl(`themes/${encodeURIComponent(id)}.json`)}?ts=${Date.now()}`,
    { cache: "no-store" },
  );
  if (!res.ok) throw new Error(`theme ${id}: ${res.status}`);
  return (await res.json()) as ThemePack;
}

export async function listThemeSummaries(): Promise<
  {
    id: string;
    name: string;
    swatch?: string;
    tagline?: string;
    local?: boolean;
  }[]
> {
  const index = await fetchThemeIndex().catch(() => ({
    packs: [] as string[],
  }));
  const out: {
    id: string;
    name: string;
    swatch?: string;
    tagline?: string;
    local?: boolean;
  }[] = [];
  for (const id of index.packs) {
    try {
      const p = await fetchThemePack(id);
      out.push({
        id: p.id,
        name: p.name,
        swatch: p.swatch,
        tagline: p.tagline,
      });
    } catch {
      /* skip broken pack */
    }
  }
  for (const p of listLocalThemes()) {
    if (out.some((x) => x.id === p.id)) continue;
    out.push({
      id: p.id,
      name: p.name,
      swatch: p.swatch,
      tagline: p.tagline,
      local: true,
    });
  }
  return out;
}

/** Built-in pack or local user pack. */
export async function resolveThemePack(id: string): Promise<ThemePack> {
  const local = getLocalTheme(id);
  if (local) return local;
  return fetchThemePack(id);
}
