import Table from "cli-table3";
import pc from "picocolors";
import { groupByCourse, urgency, type Urgency } from "../core/filter.js";
import { formatDue, timeLeft } from "../core/time.js";
import type { Deadline } from "../core/types.js";

// red when under 24h, yellow when under 3 days, dimmed otherwise
const paint: Record<Urgency, (s: string) => string> = {
  overdue: pc.magenta,
  urgent: pc.red,
  soon: pc.yellow,
  later: pc.dim,
};

export function renderTable(deadlines: Deadline[], now: Date, days: number): string {
  if (deadlines.length === 0) {
    return pc.green(`Nothing due in the next ${days} days!`);
  }

  const table = new Table({ head: ["Course", "Item", "Due", "Left"] });

  for (const group of groupByCourse(deadlines)) {
    group.items.forEach((d, i) => {
      const u = urgency(d.due, now);
      table.push([
        i === 0 ? group.course : "",
        paint[u](d.title),
        formatDue(d.due),
        paint[u](timeLeft(d.due, now)),
      ]);
    });
  }

  return table.toString();
}

/** One line, for shell prompts and status bars: "CP264 Assignment 04 · due in 5h". */
export function renderNext(deadlines: Deadline[], now: Date, days: number): string {
  const d = deadlines[0];
  if (!d) return pc.green(`Nothing due in the next ${days} days`);
  const verb = { due: "due ", closes: "closes ", event: "" }[d.kind];
  return `${pc.bold(d.course)} ${d.title} ${paint[urgency(d.due, now)](`· ${verb}${timeLeft(d.due, now)}`)}`;
}

/** Machine-readable output for scripts: plain data, no colors. */
export function renderJson(deadlines: Deadline[], now: Date): string {
  return JSON.stringify(
    deadlines.map((d) => ({
      course: d.course,
      courseName: d.courseName ?? null,
      title: d.title,
      kind: d.kind,
      due: d.due.toISOString(),
      hoursLeft: Math.round(((d.due.getTime() - now.getTime()) / 3_600_000) * 10) / 10,
      urgency: urgency(d.due, now),
      url: d.url ?? null,
    })),
    null,
    2,
  );
}
