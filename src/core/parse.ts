import { brightspaceDeadline } from "./adapters/brightspace.js";
import { readEvents } from "./events.js";
import type { Deadline, Source } from "./types.js";

export interface ParsedFeed {
  source: Source;
  deadlines: Deadline[];
}

/**
 * Calendar text in, clean deadlines out This is the whole engine in one call:
 * read the events, run each through the Brightspace rules, drop non-deadlines, then remove duplicates
 */
export function parseFeed(ics: string): ParsedFeed {
  const deadlines: Deadline[] = [];
  for (const event of readEvents(ics)) {
    const deadline = brightspaceDeadline(event);
    if (deadline) deadlines.push(deadline);
  }
  return { source: "brightspace", deadlines: dedupe(deadlines) };
}

/**
 * Brightspace often lists one item twice: "X - Due" and "X - Availability Ends"
 * If an item has a due date, its "closes" copy adds nothing, so we drop it, and the same goes for exact repeats
 * Exact repeats are dropped too, because Brightspace sometimes lists the same item twice with the same date and time
 */
export function dedupe(list: Deadline[]): Deadline[] {
  const itemKey = (d: Deadline) => `${d.course}|${d.title}`;
  const hasDue = new Set(list.filter((d) => d.kind === "due").map(itemKey));
  const seen = new Set<string>();

  return list.filter((d) => {
    if (d.kind === "closes" && hasDue.has(itemKey(d))) return false;
    const key = `${itemKey(d)}|${d.kind}|${d.due.getTime()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
