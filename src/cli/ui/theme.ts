import type { Urgency } from "../../core/filter.js";
import type { DeadlineKind } from "../../core/types.js";

// Colors from the Duely Design System: warm near-black inks, a sky-blue brand color for the logo,
// and marigold, which means "due soon".
// Marigold is also literally the "due soon" color, so it carries meaning, not just decoration.
export const palette = {
  ink950: "#0e0f11",
  ink700: "#2f333a", // hairlines and rules
  fg1: "#e8e9eb", // main text
  fg2: "#a8adb5", // secondary text
  fg3: "#626873", // dim text
  accent: "#f5b841", // marigold: the "due soon" color
  brand: "#7cc4ff", // sky blue: the logo, the [due]ly highlight and the spinner
  red: "#ff6161",
  orange: "#ff9b45",
  green: "#7fd49a",
  track: "#2f333a", // the empty part of the urgency bar
};

// Overdue red, today orange, soon marigold, later green.
export const urgencyColor: Record<Urgency, string> = {
  overdue: palette.red,
  urgent: palette.orange,
  soon: palette.accent,
  later: palette.green,
};

export const kindColor: Record<DeadlineKind, string> = {
  due: "#f5b841",
  closes: "#ff8a7a",
  event: "#73c8e6",
};
