/*
 * Captures real duely screens (with their colors) for the demo video.
 *
 * It renders the actual Ink components with the demo feed at a fixed moment in time,
 * then turns the terminal color codes into plain data the video can draw:
 * one entry per line, each line a list of { text, colors } pieces.
 *
 * Run from the repo root:  FORCE_COLOR=3 TZ=America/Toronto npx tsx scripts/capture-for-video.tsx
 */
import { writeFileSync } from "node:fs";
import { renderToString } from "ink";
import React from "react"; // this script sits outside tsconfig's "include", so JSX needs React in scope
import { parseFeed } from "../src/core/parse.js";
import { upcoming } from "../src/core/filter.js";
import { demoFeed } from "../src/cli/demo.js";
import { renderNext } from "../src/cli/render.js";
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

// The few basic (non-truecolor) codes picocolors uses, mapped onto the design system colors.
const BASIC: Record<number, string> = {
  31: "#ff6161",
  32: "#7fd49a",
  33: "#f5b841",
  35: "#ff8a7a",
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
        } else if (BASIC[c]) style = { ...style, fg: BASIC[c] };
      }
    }
    push(raw.slice(last));
    lines.push(line);
  }
  // Drop blank lines at the very start and end.
  while (lines.length && lines[0]!.every((p) => !p.text.trim())) lines.shift();
  while (lines.length && lines.at(-1)!.every((p) => !p.text.trim())) lines.pop();
  return lines;
}

const { deadlines } = parseFeed(demoFeed(NOW));
const view = (course?: string) =>
  renderToString(<DeadlineView deadlines={deadlines} now={NOW} days={14} course={course} links={false} width={WIDTH} />, {
    columns: WIDTH + 2,
  });

const captures = {
  width: WIDTH,
  main: parseAnsi(view()),
  course: parseAnsi(view("CP264")),
  next: parseAnsi(renderNext(upcoming(deadlines, { now: NOW, days: 14 }), NOW, 14)),
  logo: parseAnsi(renderToString(<Logo />, { columns: 60 })),
};

writeFileSync(new URL("../video/src/captures.json", import.meta.url), JSON.stringify(captures, null, 1));
console.log(
  Object.entries(captures)
    .filter(([, v]) => Array.isArray(v))
    .map(([k, v]) => `${k}: ${(v as Piece[][]).length} lines`)
    .join(", "),
);
