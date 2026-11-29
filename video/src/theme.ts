// Duely Design System colors and fonts.
export const C = {
  bg: "#0e0f11",
  window: "#15171a",
  rule: "#2f333a",
  fg1: "#e8e9eb",
  fg2: "#a8adb5",
  fg3: "#626873",
  accent: "#f5b841", // marigold: the "due soon" color
  brand: "#7cc4ff", // sky blue: the logo, cursor, prompt and highlights
  orange: "#ff9b45",
  red: "#ff6161",
  green: "#7fd49a",
  coral: "#ff8a7a",
  cyan: "#73c8e6",
};

export const KIND_COLOR: Record<string, string> = { due: C.accent, closes: C.coral, event: C.cyan };

export const FONTS = {
  // Terminal output: DejaVu Sans Mono has every box-drawing and block character duely draws.
  terminal: '"DejaVu Sans Mono", monospace',
  // Wordmark and captions, from the design system.
  display: '"Martian Mono", monospace',
  text: '"IBM Plex Mono", monospace',
};
