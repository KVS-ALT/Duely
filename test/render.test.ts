import { describe, expect, it } from "vitest";
import { renderTable } from "../src/cli/render.js";
import type { Deadline } from "../src/core/types.js";

// vitest doesn't run inside a real terminal, so picocolors turns color off automatically.
// That means these strings come back plain, with no ANSI codes to worry about.
const now = new Date("2026-11-20T12:00:00Z");
const inHours = (h: number) => new Date(now.getTime() + h * 3_600_000);
const item = (course: string, title: string, hours: number): Deadline => ({
  kind: "due", course, title, due: inHours(hours), allDay: false, source: "brightspace",
});

describe("renderTable", () => {
  it("shows an all-clear message when there's nothing due", () => {
    expect(renderTable([], now, 14)).toContain("Nothing due");
    expect(renderTable([], now, 14)).toContain("14");
  });

  it("includes the course, title, due date and time left for every item", () => {
    const text = renderTable([item("CP264", "Assignment 04", 5)], now, 14);
    expect(text).toContain("CP264");
    expect(text).toContain("Assignment 04");
    expect(text).toContain("Nov 20"); // from formatDue
    expect(text).toContain("5h"); // from timeLeft
  });

  it("prints the course code once per group, not once per item", () => {
    const text = renderTable([item("CP264", "A", 5), item("CP264", "B", 30)], now, 14);
    expect(text.match(/CP264/g)).toHaveLength(1);
    expect(text).toContain("A");
    expect(text).toContain("B");
  });

  it("keeps multiple courses separate", () => {
    const text = renderTable([item("CP264", "A", 5), item("MA238", "B", 10)], now, 14);
    expect(text).toContain("CP264");
    expect(text).toContain("MA238");
  });
});
