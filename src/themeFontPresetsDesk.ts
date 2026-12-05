/** Desk / modern / system font packs */
import type { ThemeFontPreset } from "./themeFontTypes";


export const FONT_PRESETS_DESK: ThemeFontPreset[] = [
  {
    id: "desk",
    label: "Desk",
    faces: "Plex Serif · Plex Sans · Plex Sans",
    fonts: {
      display: "IBM Plex Sans",
      body: "IBM Plex Sans",
      google:
        "IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Serif:wght@600;700",
    },
    vars: {
      "--font-nameplate": '"IBM Plex Serif", Georgia, serif',
      "--font-display": '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
      "--font-body": '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
      "--font-ui": '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
    },
  },
  {
    id: "humanist",
    label: "Humanist",
    faces: "Source Serif · Source Sans · Source Serif",
    fonts: {
      display: "Source Sans 3",
      body: "Source Serif 4",
      google:
        "Source+Sans+3:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700",
    },
    vars: {
      "--font-nameplate": '"Source Serif 4", Georgia, serif',
      "--font-display": '"Source Sans 3", "Segoe UI", sans-serif',
      "--font-body": '"Source Serif 4", Georgia, serif',
      "--font-ui": '"Source Sans 3", "Segoe UI", sans-serif',
    },
  },
  {
    id: "modern",
    label: "Modern",
    faces: "Instrument Serif · Figtree · Figtree",
    fonts: {
      display: "Figtree",
      body: "Figtree",
      google: "Instrument+Serif&family=Figtree:wght@400;500;600;700",
    },
    vars: {
      "--font-nameplate": '"Instrument Serif", Georgia, serif',
      "--font-display": '"Figtree", "Segoe UI", sans-serif',
      "--font-body": '"Figtree", "Segoe UI", sans-serif',
      "--font-ui": '"Figtree", "Segoe UI", sans-serif',
    },
  },
  {
    id: "venus",
    label: "Display",
    faces: "Fraunces · Syne · DM Sans",
    fonts: {
      display: "Syne",
      body: "DM Sans",
      google:
        "Syne:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&family=Fraunces:opsz,wght@9..144,700;9..144,900",
    },
    vars: {
      "--font-nameplate": '"Fraunces", Georgia, serif',
      "--font-display": '"Syne", "Avenir Next", sans-serif',
      "--font-body": '"DM Sans", "Segoe UI", sans-serif',
      "--font-ui": '"DM Sans", "Segoe UI", sans-serif',
    },
  },
  {
    id: "pulse",
    label: "Pulse",
    faces: "Orbitron · Space Grotesk · Plex Sans",
    fonts: {
      display: "Space Grotesk",
      body: "IBM Plex Sans",
      google:
        "Orbitron:wght@600;700&family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600",
    },
    vars: {
      "--font-nameplate": '"Orbitron", "Space Grotesk", sans-serif',
      "--font-display": '"Space Grotesk", "Segoe UI", system-ui, sans-serif',
      "--font-body": '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
      "--font-ui": '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif',
    },
  },
  {
    id: "mono",
    label: "Mono",
    faces: "Plex Mono · Plex Mono · Plex Sans",
    fonts: {
      display: "IBM Plex Mono",
      body: "IBM Plex Sans",
      google:
        "IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600",
    },
    vars: {
      "--font-nameplate": '"IBM Plex Mono", ui-monospace, monospace',
      "--font-display": '"IBM Plex Mono", ui-monospace, monospace',
      "--font-body": '"IBM Plex Sans", "Segoe UI", sans-serif',
      "--font-ui": '"IBM Plex Sans", "Segoe UI", sans-serif',
    },
  },
  {
    id: "system",
    label: "System",
    faces: "Georgia · Segoe UI · Segoe UI",
    fonts: {
      display: "Segoe UI",
      body: "Segoe UI",
    },
    vars: {
      "--font-nameplate": 'Georgia, "Times New Roman", serif',
      "--font-display": '"Segoe UI", system-ui, sans-serif',
      "--font-body": '"Segoe UI", system-ui, sans-serif',
      "--font-ui": '"Segoe UI", system-ui, sans-serif',
    },
  },

];
