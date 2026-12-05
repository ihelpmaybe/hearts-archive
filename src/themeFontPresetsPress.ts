/** Press / editorial font packs */
import type { ThemeFontPreset } from "./themeFontTypes";

export const FONT_PRESETS_PRESS: ThemeFontPreset[] = [
  {
    id: "newsprint",
    label: "Newsprint",
    faces: "Playfair · Oswald · Newsreader",
    fonts: {
      display: "Oswald",
      body: "Newsreader",
      google:
        "Oswald:wght@500;600;700&family=Playfair+Display:wght@700;900&family=Newsreader:opsz,wght@6..72,400;6..72,600;6..72,700&family=Libre+Franklin:wght@400;500;600",
    },
    vars: {
      "--font-nameplate": '"Playfair Display", Georgia, serif',
      "--font-display": '"Oswald", "Arial Narrow", Impact, sans-serif',
      "--font-body": '"Newsreader", Georgia, serif',
      "--font-ui": '"Libre Franklin", "Segoe UI", sans-serif',
    },
  },
  {
    id: "broadsheet",
    label: "Broadsheet",
    faces: "Libre Baskerville · Baskerville · Source Serif",
    fonts: {
      display: "Libre Baskerville",
      body: "Source Serif 4",
      google:
        "Libre+Baskerville:wght@400;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&family=Libre+Franklin:wght@400;500;600",
    },
    vars: {
      "--font-nameplate": '"Libre Baskerville", Georgia, serif',
      "--font-display": '"Libre Baskerville", Georgia, serif',
      "--font-body": '"Source Serif 4", Georgia, serif',
      "--font-ui": '"Libre Franklin", "Segoe UI", sans-serif',
    },
  },
  {
    id: "magazine",
    label: "Magazine",
    faces: "Playfair · Playfair · Lora",
    fonts: {
      display: "Playfair Display",
      body: "Lora",
      google:
        "Playfair+Display:ital,wght@0,600;0,700;0,900;1,400&family=Lora:wght@400;500;600;700&family=Karla:wght@400;500;600",
    },
    vars: {
      "--font-nameplate": '"Playfair Display", Georgia, serif',
      "--font-display": '"Playfair Display", Georgia, serif',
      "--font-body": '"Lora", Georgia, serif',
      "--font-ui": '"Karla", "Segoe UI", sans-serif',
    },
  },
  {
    id: "editorial",
    label: "Editorial",
    faces: "Cormorant · Cormorant · EB Garamond",
    fonts: {
      display: "Cormorant Garamond",
      body: "EB Garamond",
      google:
        "Cormorant+Garamond:wght@500;600;700&family=EB+Garamond:wght@400;500;600;700&family=Jost:wght@400;500;600",
    },
    vars: {
      "--font-nameplate": '"Cormorant Garamond", Georgia, serif',
      "--font-display": '"Cormorant Garamond", Georgia, serif',
      "--font-body": '"EB Garamond", Georgia, serif',
      "--font-ui": '"Jost", "Segoe UI", sans-serif',
    },
  },
  {
    id: "condensed",
    label: "Condensed",
    faces: "Bebas Neue · Bebas Neue · Newsreader",
    fonts: {
      display: "Bebas Neue",
      body: "Newsreader",
      google:
        "Bebas+Neue&family=Newsreader:opsz,wght@6..72,400;6..72,600;6..72,700&family=Barlow+Condensed:wght@400;500;600",
    },
    vars: {
      "--font-nameplate": '"Bebas Neue", "Arial Narrow", sans-serif',
      "--font-display": '"Bebas Neue", "Arial Narrow", sans-serif',
      "--font-body": '"Newsreader", Georgia, serif',
      "--font-ui": '"Barlow Condensed", "Segoe UI", sans-serif',
    },
  },
  {
    id: "tabloid",
    label: "Tabloid",
    faces: "Anton · Anton · Roboto Slab",
    fonts: {
      display: "Anton",
      body: "Roboto Slab",
      google:
        "Anton&family=Roboto+Slab:wght@400;500;600;700&family=Roboto:wght@400;500;700",
    },
    vars: {
      "--font-nameplate": '"Anton", Impact, sans-serif',
      "--font-display": '"Anton", Impact, sans-serif',
      "--font-body": '"Roboto Slab", Georgia, serif',
      "--font-ui": '"Roboto", "Segoe UI", sans-serif',
    },
  }
];
