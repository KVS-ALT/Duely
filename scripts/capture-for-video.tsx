/*
 * Captures real duely output (with its colors) for the launch video.
 *
 * Renders the actual Ink components with the demo feed at a frozen moment, runs the real
 * Brightspace rules over the sample feed, and records real `npm test` output. Terminal color
 * codes are turned into plain data the video can draw: one entry per line, each line a list
 * of { text, colors } pieces.
 *
 * Run from the repo root:  FORCE_COLOR=3 TZ=America/Toronto npx tsx scripts/capture-for-video.tsx
 */
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { renderToString } from "ink";
import React from "react"; // this script sits outside tsconfig's "include", so JSX needs React in scope
import { brightspaceDeadline } from "../src/core/adapters/brightspace.js";
import { readEvents } from "../src/core/events.js";
import { upcoming } from "../src/core/filter.js";
import { dedupe, parseFeed } from "../src/core/parse.js";
import { redact } from "../src/core/redact.js";
import { demoFeed } from "../src/cli/demo.js";
import { renderJson, renderNext } from "../src/cli/render.js";
import { DeadlineView } from "../src/cli/ui/App.js";
import { Logo } from "../src/cli/ui/Logo.js";

// Thursday afternoon, Nov 26 2026, 1:00 PM in Toronto. Frozen so the video never changes.
const NOW = new Date("2026-11-26T18:00:00Z");
const WIDTH = 84;

export interface Piece {
  text: string;
  fg?: string;
  bg?: string;
  bold?: boolean;
}

// The basic (non-truecolor) codes picocolors and vitest use, mapped onto the design system colors.
const BASIC: Record<number, string> = {
  31: "#ff6161",
  32: "#7fd49a",
  33: "#f5b841",
  34: "#73c8e6",
  35: "#ff8a7a",
  36: "#73c8e6",
  37: "#e8e9eb",
  90: "#626873",
};

/** Splits terminal output into lines of colored pieces. */
function parseAnsi(output: string): Piece[][] {
  const lines: Piece[][] = [];
  for (const raw of output.split("\n")) {
    const line: Piece[] = [];
    let style: Omit<Piece, "text"> = {};
    const re = /\x1b\[([0-9;]*)m|\x1b\]8;;[^\x07]*\x07/g;
    let last = 0;
    let m: RegExpExecArray | null;
    const push = (text: string) => {
      if (text) line.push({ text, ...style });
    };
    while ((m = re.exec(raw))) {
      push(raw.slice(last, m.index));
      last = re.lastIndex;
      if (m[1] === undefined) continue; // a hyperlink marker, not a color
      const codes = m[1] === "" ? [0] : m[1].split(";").map(Number);
      for (let i = 0; i < codes.length; i++) {
        const c = codes[i]!;
        if (c === 0) style = {};
        else if (c === 1) style = { ...style, bold: true };
        else if (c === 2) style = { ...style, fg: "#626873" };
        else if (c === 22) style = { ...style, bold: false };
        else if (c === 39) style = { ...style, fg: undefined };
        else if (c === 49) style = { ...style, bg: undefined };
        else if ((c === 38 || c === 48) && codes[i + 1] === 2) {
          const hex = "#" + codes.slice(i + 2, i + 5).map((n) => n.toString(16).padStart(2, "0")).join("");
          style = c === 38 ? { ...style, fg: hex } : { ...style, bg: hex };
          i += 4;
        } else if (c >= 41 && c <= 47) style = { ...style, bg: BASIC[c - 10] };
        else if (BASIC[c]) style = { ...style, fg: BASIC[c] };
      }
    }
    push(raw.slice(last));
    lines.push(line);
  }
  while (lines.length && lines[0]!.every((p) => !p.text.trim())) lines.shift();
  while (lines.length && lines.at(-1)!.every((p) => !p.text.trim())) lines.pop();
  return lines;
}

const plain = (text: string): Piece[][] => text.split("\n").map((t) => (t ? [{ text: t }] : []));

// --- The deadline screens ---------------------------------------------------------------
const { deadlines } = parseFeed(demoFeed(NOW));
const list = upcoming(deadlines, { now: NOW, days: 14 });
const view = (course?: string) =>
  renderToString(<DeadlineView deadlines={deadlines} now={NOW} days={14} course={course} links={false} width={WIDTH} />, {
    columns: WIDTH + 2,
  });

// --- The raw feed, and what the Brightspace rules decide for each event -----------------
const fixture = readFileSync(new URL("../test/fixtures/brightspace.sample.ics", import.meta.url), "utf8").replace(/\r/g, "");
const events = readEvents(fixture);
const kept = dedupe(events.map((e) => brightspaceDeadline(e)).filter((d) => d !== null));

const blocks = fixture.split("BEGIN:VEVENT").slice(1).map((b) => "BEGIN:VEVENT" + b.split("END:VCALENDAR")[0]);
const fates = blocks.map((block) => {
  const field = (name: string) => block.match(new RegExp(`^${name}:(.*)$`, "m"))?.[1]?.trim() ?? "";
  const summary = field("SUMMARY");
  const location = field("LOCATION");
  const uid = field("UID");
  if (field("STATUS") === "CANCELLED") return { summary, location, kept: null, reason: "cancelled" };
  const event = events.find((e) => e.uid === uid)!;
  const deadline = brightspaceDeadline(event);
  if (!deadline) {
    return { summary, location, kept: null, reason: /available/i.test(summary) ? "opens, not due" : "not a deadline" };
  }
  const survived = kept.some((k) => k.title === deadline.title && k.course === deadline.course && k.kind === deadline.kind);
  if (!survived) return { summary, location, kept: null, reason: "duplicate" };
  return { summary, location, kept: { course: deadline.course, title: deadline.title, kind: deadline.kind }, reason: "" };
});

// Raw lines with the event they belong to, so the video can light up the noise.
const rawLines: { text: string; event: number }[] = [];
fixture.split("\n").forEach((text) => {
  if (text.startsWith("BEGIN:VEVENT")) rawLines.push({ text, event: rawLines.filter((l) => l.text === "BEGIN:VEVENT").length });
  else rawLines.push({ text, event: rawLines.at(-1)?.event ?? -1 });
});
let current = -1;
for (const line of rawLines) {
  if (line.text === "BEGIN:VEVENT") current++;
  line.event = line.text.startsWith("BEGIN:VCALENDAR") || line.text.startsWith("VERSION") || line.text.startsWith("PRODID") ? -1 : current;
  if (line.text === "END:VCALENDAR") line.event = -1;
}

// --- Real test output ---------------------------------------------------------------------
const testOutput = execSync("npx vitest run", {
  env: { ...process.env, FORCE_COLOR: "1" },
  encoding: "utf8",
  cwd: new URL("..", import.meta.url).pathname,
});
const testLines = parseAnsi(testOutput).filter((l) => l.some((p) => p.text.trim()));

const FEED_URL = "https://mylearningspace.wlu.ca/d2l/le/calendar/feed/user/feed.ics?token=xxxxxxxx";

const captures = {
  width: WIDTH,
  main: parseAnsi(view()),
  course: parseAnsi(view("CP264")),
  next: parseAnsi(renderNext(list, NOW, 14)),
  json: plain(renderJson(list.slice(0, 1), NOW)),
  logo: parseAnsi(renderToString(<Logo />, { columns: 60 })),
  redacted: redact(FEED_URL),
  raw: rawLines.filter((l) => l.text.trim()),
  fates,
  tests: testLines.slice(-14),
};

writeFileSync(new URL("../video/src/captures.json", import.meta.url), JSON.stringify(captures, null, 1));
console.log(
  `main ${captures.main.length}, course ${captures.course.length}, json ${captures.json.length}, raw ${captures.raw.length}, fates ${fates.length}, tests ${captures.tests.length}`,
);
for (const f of fates) console.log(`${f.summary.padEnd(50)} → ${f.kept ? `${f.kept.course} ${f.kept.title} (${f.kept.kind})` : `dropped: ${f.reason}`}`);
for (const l of captures.tests) console.log(l.map((p) => p.text).join(""));
