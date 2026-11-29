import type { Urgency } from "../../core/filter.js";
import type { DeadlineKind } from "../../core/types.js";

// Catppuccin Mocha-inspired colors. Ink falls back gracefully on terminals without full color.
export const palette = {
  red: "#f38ba8",
  yellow: "#f9e2af",
  green: "#a6e3a1",
  blue: "#89b4fa",
  mauve: "#cba6f7",
  pink: "#f5c2e7",
  teal: "#94e2d5",
  peach: "#fab387",
  sky: "#89dceb",
  dim: "#6c7086",
  track: "#45475a", // the empty part of the urgency bar
  base: "#1e1e2e", // dark text drawn on top of the colored course badges
};

export const wordmarkGradient = [palette.blue, palette.mauve, palette.pink];

export const urgencyColor: Record<Urgency, string> = {
  overdue: palette.mauve,
  urgent: palette.red,
  soon: palette.yellow,
  later: palette.dim,
};

export const kindLabel: Record<DeadlineKind, string> = {
  due: "due",
  closes: "closes",
  event: "event",
};

// Each course gets its own badge color, in the order the courses appear.
const courseColors = [palette.teal, palette.blue, palette.peach, palette.mauve, palette.sky, palette.pink, palette.green];
export const courseColor = (index: number) => courseColors[index % courseColors.length]!;
