/** Font preset catalog — peels re-export type + merge packs. */
export type { ThemeFontPreset } from "./themeFontTypes";
import type { ThemeFontPreset } from "./themeFontTypes";
import { FONT_PRESETS_PRESS } from "./themeFontPresetsPress";
import { FONT_PRESETS_DESK } from "./themeFontPresetsDesk";

/**
 * Font packs for Make Theme.
 * Role map (must stay consistent):
 *   --font-nameplate = masthead title
 *   --font-display   = A1 / section heads
 *   --font-body      = article text
 *   --font-ui        = rail / chrome
 * `faces` string order: Nameplate · Heads · Body
 */
export const FONT_PRESETS: ThemeFontPreset[] = [
  ...FONT_PRESETS_PRESS,
  ...FONT_PRESETS_DESK,
];
