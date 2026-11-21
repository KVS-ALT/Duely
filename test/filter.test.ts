import { describe, expect, it } from "vitest";
import { groupByCourse, upcoming, urgency } from "../src/core/filter.js";
import type { Deadline } from "../src/core/types.js";

// A fixed "now" so the tests give the same answer every day.
const now = new Date("2026-10-28T12:00:00Z");
const inHours = (hours: number) => new Date(now.getTime() + hours * 60 * 60 * 1000);
const item = (course: string, title: string, hours: number, courseName?: string): Deadline => ({
  kind: "due",
  course,
  courseName,
  title,
  due: inHours(hours),
  allDay: false,
  source: "brightspace",
});

const all = [
  item("CP264", "late", -3),
  item("MA238", "far", 24 * 20),
  item("CP264", "b", 30, "Data Structures II"),
  item("CP213", "a", 2),
  item("CP264", "c", 5),
];
const titles = (list: Deadline[]) => list.map((d) => d.title);

describe("upcoming", () => {
  it("keeps the next 14 days by default, hides overdue items, and sorts soonest first", () => {
    expect(titles(upcoming(all, { now }))).toEqual(["a", "c", "b"]);
  });

  it("looks further ahead with days", () => {
    expect(titles(upcoming(all, { now, days: 30 }))).toEqual(["a", "c", "b", "far"]);
  });

  it("can include overdue items", () => {
    expect(titles(upcoming(all, { now, includeOverdue: true }))).toEqual(["late", "a", "c", "b"]);
  });

  it("filters by course, ignoring case, spaces and dashes, matching the start of the code", () => {
    expect(titles(upcoming(all, { now, course: "cp 264" }))).toEqual(["c", "b"]);
    expect(titles(upcoming(all, { now, course: "CP-264" }))).toEqual(["c", "b"]);
    expect(upcoming(all, { now, course: "cp" })).toHaveLength(3);
  });

  it("doesn't change the list it was given", () => {
    const copy = [...all];
    upcoming(all, { now });
    expect(all).toEqual(copy);
  });
});

describe("groupByCourse", () => {
  const groups = groupByCourse(upcoming(all, { now }));

  it("orders courses by their most urgent item", () => {
    expect(groups.map((g) => g.course)).toEqual(["CP213", "CP264"]);
  });

  it("keeps each course's items in order", () => {
    expect(titles(groups[1]!.items)).toEqual(["c", "b"]);
  });

  it("carries the course's full name when any item has it", () => {
    expect(groups[1]!.courseName).toBe("Data Structures II");
    expect(groups[0]!.courseName).toBeUndefined();
  });
});

describe("urgency", () => {
  it.each([
    [-1, "overdue"],
    [0.5, "urgent"],
    [23.9, "urgent"],
    [24, "soon"],
    [71.9, "soon"],
    [72, "later"],
  ])("%s hours left → %s", (hours, expected) => {
    expect(urgency(inHours(hours), now)).toBe(expected);
  });
});
