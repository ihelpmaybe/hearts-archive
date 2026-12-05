/** Theme studio color field catalog — peeled from theme.ts */

export const THEME_COLOR_FIELDS: {
  key: string;
  label: string;
  hint: string;
  group: "paper" | "ink" | "accent" | "status";
}[] = [
  { key: "--bg", label: "Page", hint: "Background behind the paper", group: "paper" },
  { key: "--panel", label: "Surface", hint: "Cards and panels", group: "paper" },
  { key: "--panel-2", label: "Surface 2", hint: "Slightly raised / inset", group: "paper" },
  { key: "--line", label: "Rules", hint: "Lines, borders, rules", group: "paper" },
  { key: "--text", label: "Ink", hint: "Headlines and body", group: "ink" },
  { key: "--muted", label: "Quiet ink", hint: "Bylines, meta, hints", group: "ink" },
  { key: "--accent", label: "Accent", hint: "Links, kickers, focus", group: "accent" },
  { key: "--accent-hot", label: "Accent bright", hint: "Hover / emphasis", group: "accent" },
  { key: "--gold", label: "Gold", hint: "Ornament / highlight", group: "accent" },
  { key: "--ok", label: "OK", hint: "Success / on Pulse", group: "status" },
  { key: "--warn", label: "Warn", hint: "Caution", group: "status" },
  { key: "--bad", label: "Bad", hint: "Errors / wrong network", group: "status" },
];

export const THEME_COLOR_KEYS = THEME_COLOR_FIELDS.map((f) => f.key);

export const THEME_COLOR_GROUPS: {
  id: "paper" | "ink" | "accent" | "status";
  title: string;
  blurb: string;
}[] = [
  { id: "paper", title: "Paper", blurb: "Background, surfaces, rules" },
  { id: "ink", title: "Ink", blurb: "Reading text" },
  { id: "accent", title: "Accent", blurb: "Brand color on the face" },
  { id: "status", title: "Status", blurb: "Wallet and system messages" },
];
