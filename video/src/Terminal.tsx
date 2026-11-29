import type { CSSProperties } from "react";
import { C, FONTS } from "./theme";

export interface Piece {
  text: string;
  fg?: string;
  bg?: string;
  bold?: boolean;
}
export type Lines = Piece[][];

/** Draws captured duely output: one row per line, each piece in its real colors. */
export function TerminalText({
  lines,
  visible = lines.length,
  fontSize,
  lineHeight = 1.25,
  focus,
  dim = 0,
}: {
  lines: Lines;
  /** How many lines are revealed so far (for line-by-line reveals). */
  visible?: number;
  fontSize: number;
  lineHeight?: number;
  /** A line to keep bright while the others are dimmed. */
  focus?: number;
  /** How much to dim the non-focused lines, 0 (none) to 1 (fully). */
  dim?: number;
}) {
  return (
    <div style={{ fontFamily: FONTS.terminal, fontSize, lineHeight, whiteSpace: "pre", color: C.fg1 }}>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{ height: `${lineHeight}em`, opacity: i >= visible ? 0 : i === focus ? 1 : 1 - 0.8 * dim }}
        >
          {line.map((p, j) => (
            <span
              key={j}
              style={{ color: p.fg ?? C.fg1, backgroundColor: p.bg, fontWeight: p.bold ? 700 : 400 }}
            >
              {p.text}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A dark terminal window frame, per the design system: 10px corners, one shadow, hairline border. */
export function Window({ children, style }: { children: React.ReactNode; style?: CSSProperties }) {
  return (
    <div
      style={{
        background: C.window,
        border: `1px solid ${C.rule}`,
        borderRadius: 10,
        boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div style={{ display: "flex", gap: 8, padding: "14px 16px", borderBottom: `1px solid ${C.rule}` }}>
        {[C.rule, C.rule, C.rule].map((c, i) => (
          <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
        ))}
      </div>
      <div style={{ padding: "22px 26px" }}>{children}</div>
    </div>
  );
}

/** "$ duely --course CP264" being typed, with a block cursor. */
export function Prompt({
  command,
  typed,
  fontSize,
  cursorOn,
}: {
  command: string;
  /** How many characters of the command are typed so far. */
  typed: number;
  fontSize: number;
  cursorOn: boolean;
}) {
  return (
    <div style={{ fontFamily: FONTS.terminal, fontSize, lineHeight: 1.25, whiteSpace: "pre", color: C.fg1 }}>
      <span style={{ color: C.accent }}>$ </span>
      {command.slice(0, typed)}
      <span style={{ background: cursorOn ? C.accent : "transparent" }}> </span>
    </div>
  );
}
