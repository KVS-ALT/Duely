import { render } from "ink-testing-library";
import { describe, expect, it } from "vitest";
import { App } from "../src/cli/ui/App.js";
import { barCells } from "../src/cli/ui/format.js";
import type { Deadline } from "../src/core/types.js";

const now = new Date();
const inHours = (h: number) => new Date(now.getTime() + h * 3_600_000);
const deadlines: Deadline[] = [
  { kind: "due", course: "CP264", courseName: "Data Structures II", title: "Assignment 04", due: inHours(5), allDay: false, source: "brightspace" },
  { kind: "closes", course: "CP213", title: "Quiz 6 with a very long name that should get shortened nicely", due: inHours(60), allDay: false, source: "brightspace" },
];

// Ink draws asynchronously, and the app quits after its final frame,
// so search every frame it drew until one contains the text we expect.
async function frameContaining(frames: string[], text: string): Promise<string> {
  for (let i = 0; i < 50; i++) {
    const frame = frames.findLast((f) => f.includes(text));
    if (frame) return frame;
    await new Promise((r) => setTimeout(r, 10));
  }
  throw new Error(`never drew "${text}":\n${frames.at(-1)}`);
}

const props = { loadingLabel: "Loading…", days: 14, links: false };

describe("App", () => {
  it("shows the header, course groups and countdowns", async () => {
    const { frames } = render(<App {...props} load={async () => ({ deadlines })} />);
    const frame = await frameContaining(frames, "Assignment 04");
    expect(frame).toContain("2 deadlines");
    expect(frame).toContain("CP264");
    expect(frame).toContain("Data Structures II");
    expect(frame).toContain("closes");
    expect(frame).toMatch(/in [45]h/);
  });

  it("keeps every row on one line, shortening long titles", async () => {
    const { frames } = render(<App {...props} load={async () => ({ deadlines })} />);
    const frame = await frameContaining(frames, "Quiz 6");
    expect(frame).toContain("…");
    expect(frame).not.toMatch(/\n\s+nicely/);
  });

  it("shows an all-clear box when nothing is due", async () => {
    const { frames } = render(<App {...props} load={async () => ({ deadlines: [] })} />);
    expect(await frameContaining(frames, "All clear")).toContain("Nothing due in the next 14 days");
  });

  it("shows load errors in a box instead of crashing", async () => {
    const { frames } = render(<App {...props} load={() => Promise.reject(new Error("responded 403"))} />);
    expect(await frameContaining(frames, "Couldn't load")).toContain("responded 403");
  });
});

describe("barCells", () => {
  it("fills the urgency bar as the deadline gets closer", () => {
    expect(barCells(inHours(14 * 24), now, 14, 10)).toBe(1);
    expect(barCells(inHours(7 * 24), now, 14, 10)).toBe(5);
    expect(barCells(inHours(1), now, 14, 10)).toBe(10);
  });
});
