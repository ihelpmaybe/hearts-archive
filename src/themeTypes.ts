/** Theme pack types — peeled from theme.ts */
export type ThemePack = {
  id: string;
  name: string;
  tagline?: string;
  eyebrow?: string;
  swatch?: string;
  fonts?: { display?: string; body?: string; google?: string };
  vars: Record<string, string>;
  /** User-made pack saved in this browser */
  local?: boolean;
};

export type ThemeIndex = {
  schema?: string;
  default?: string;
  packs: string[];
};
