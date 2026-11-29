const DAY = 24 * 60 * 60 * 1000;

/**
 * How many cells of the urgency bar to fill: empty at the far end of the window, full when it's due.
 * Anything still upcoming gets at least one cell, so the bar never looks blank.
 */
export function barCells(due: Date, now: Date, days: number, width: number): number {
  const left = due.getTime() - now.getTime();
  if (left <= 0) return width;
  const filled = Math.round((1 - left / (days * DAY)) * width);
  return Math.min(width, Math.max(1, filled));
}

/** "Wed, Oct 28" and "11:59 PM" separately, so they can line up in their own columns. */
export function dueParts(due: Date): { day: string; time: string } {
  return {
    day: new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(due),
    time: new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(due),
  };
}

/** "Wed, Oct 28 · 3:04 AM", for the header. */
export function clock(now: Date): string {
  const { day, time } = dueParts(now);
  return `${day} · ${time}`;
}
