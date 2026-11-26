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
    return pc.green(`Nothing due in the next ${days} days. Enjoy it.`);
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
