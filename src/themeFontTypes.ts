/** Font preset type — peeled from themeFonts. */
import type { ThemePack } from "./themeTypes";

export type ThemeFontPreset = {
  id: string;
  label: string;
  /** Nameplate · Heads · Body */
  faces: string;
  fonts: NonNullable<ThemePack["fonts"]>;
  vars: Partial<Record<string, string>>;
};
