import type { Deadline } from "./types.js";

export interface FilterOptions {
  now?: Date;               // "current time" (tests pass a fixed one); default new Date()
  days?: number;            // how far ahead to look; default 14
  course?: string;          // e.g. "cp 264" or "CP"; matches the START of the course code
  includeOverdue?: boolean; // keep items already past due; default false
}

export interface CourseGroup {
  course: string;
  courseName?: string;
  items: Deadline[];
}

export type Urgency = "overdue" | "urgent" | "soon" | "later";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

/// Normalize course codes to a standard format
function normalizeCourse(course: string): string{
    return course.toUpperCase().replace(/[\s_-]+/g, "")
}

export function upcoming(deadlines: Deadline[], opts: FilterOptions = {}): Deadline[]{
    const now = opts.now ?? new Date();
    const days = opts.days ?? 14;
    const courseFilter = opts.course ? normalizeCourse(opts.course) : null;
    const until = now.getTime() + days * DAY;

    return deadlines
    .filter((d) => {
        const due = d.due.getTime();          // this deadline's time, as a number
        // If due is after until → return false
        if (due > until) {
            return false;
        }
        // If due is before now AND opts.includeOverdue is not on → return false
        if (due < now.getTime() && !opts.includeOverdue) {
            return false;
        }
        // If course is set AND normalizeCourse(d.course) doesn't .startsWith(course) → return false
        if (courseFilter && !normalizeCourse(d.course).startsWith(courseFilter)) {
            return false;
        }
        return true;                          // passed every rule → keep it
    })
    .sort((a, b) => a.due.getTime() - b.due.getTime());
    
}

export function groupByCourse(sorted: Deadline[]): CourseGroup[]{
    const boxes = new Map<string, Deadline[]>();
    for (const d of sorted) {
      const box = boxes.get(d.course) ?? [];
      box.push(d);
      boxes.set(d.course, box);
    }

    const groups: CourseGroup[] = [];
    for (const [course, items] of boxes) {
      groups.push({
        course,
        courseName: items.find((d) => d.courseName)?.courseName,
        items,
      });
    }
    return groups;
    
}

export function urgency(due: Date, now = new Date()): Urgency {
  const diff = due.getTime() - now.getTime();
  if (diff < 0) {
    return "overdue";
  } else if (diff < DAY) {
    return "urgent";
  } else if (diff < 3 * DAY) {
    return "soon";
  } else {
    return "later";
  }
}