import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { dedupe, parseFeed } from "../src/core/parse.js";
import { formatDue, timeLeft } from "../src/core/time.js";
import type { Deadline } from "../src/core/types.js";

const ics = readFileSync(new URL("./fixtures/brightspace.sample.ics", import.meta.url), "utf8");

describe("parseFeed (the whole engine on the sample feed)", () => {
  const { source, deadlines } = parseFeed(ics);

  it("keeps the real deadlines and exams, and nothing else", () => {
    expect(source).toBe("brightspace");
    expect(deadlines.map((d) => d.title).sort()).toEqual([
      "Assignment 04",
      "Deadline for Final Exam Off Campus Proctor Form",
      "Midterm",
      "Project Phase II",
      "Quiz 6 (Week 7)",
      "Reading Reflection 1",
    ]);
  });

  it("keeps one Assignment 04, not its 'Availability Ends' twin", () => {
    expect(deadlines.filter((d) => d.title === "Assignment 04")).toHaveLength(1);
  });
});

describe("dedupe", () => {
  const base: Deadline = {
    kind: "due", course: "CP264", title: "A1", due: new Date("2026-11-01T04:59:00Z"), allDay: false, source: "brightspace",
  };

  it("drops a 'closes' copy when the same item has a due date", () => {
    expect(dedupe([base, { ...base, kind: "closes" }])).toEqual([base]);
  });

  it("keeps 'closes' items that have no due date", () => {
    const quiz = { ...base, title: "Quiz", kind: "closes" as const };
    expect(dedupe([base, quiz])).toHaveLength(2);
  });

  it("drops exact repeats", () => {
    expect(dedupe([base, { ...base }])).toHaveLength(1);
  });
});

describe("time text", () => {
  const now = new Date("2026-10-28T12:00:00Z");
  const inHours = (h: number) => new Date(now.getTime() + h * 3_600_000);

  it.each([
    [0.75, "in 45m"],
    [5.5, "in 5h"],
    [50, "in 2d 2h"],
    [24 * 9, "in 9d"],
    [-3, "3h ago"],
  ])("%s hours → %s", (hours, expected) => {
    expect(timeLeft(inHours(hours), now)).toBe(expected);
  });

  it("formats a due date with the weekday and time", () => {
    expect(formatDue(new Date(2026, 9, 31, 23, 59))).toMatch(/Sat.*Oct.*31.*11:59/);
  });
});
