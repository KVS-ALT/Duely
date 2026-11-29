import type { CSSProperties } from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONTS } from "./theme";

export interface Piece {
  text: string;
  fg?: string;
  bg?: string;
  bold?: boolean;
}
export type Lines = Piece[][];

export const CHAR = 0.602; // DejaVu Sans Mono character width, in em
export const CHROME = 41; // window title bar height
export const PAD_X = 26;
export const PAD_Y = 22;

/** One line of captured output, in its real colors. */
export function Line({ pieces, strike }: { pieces: Piece[]; strike?: boolean }) {
  return (
    <>
      {pieces.map((p, j) => (
        <span
          key={j}
          style={{
            color: p.fg ?? C.fg1,
            backgroundColor: p.bg,
            fontWeight: p.bold ? 700 : 400,
            textDecoration: strike ? "line-through" : undefined,
          }}
        >
          {p.text}
        </span>
      ))}
    </>
  );
}

/** A row that slides up and fades in when it appears, instead of popping in. */
export function RevealRow({
  at,
  height,
  dim = 0,
  children,
}: {
  at: number;
  height: number;
  dim?: number;
  children: React.ReactNode;
}) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return <div style={{ height }} />;
  const t = spring({ frame: frame - at, fps, config: { damping: 22, mass: 0.5 } });
  return (
    <div style={{ height, opacity: t * (1 - 0.8 * dim), transform: `translateY(${(1 - t) * 10}px)`, whiteSpace: "pre" }}>
      {children}
    </div>
  );
}

/** A dark terminal window frame, per the design system: 10px corners, one shadow, hairline border. */
export function Window({
  children,
  style,
  bodyStyle,
  title,
}: {
  children: React.ReactNode;
  style?: CSSProperties;
  bodyStyle?: CSSProperties;
  title?: string;
}) {
  return (
    <div
      style={{
        background: C.window,
        border: `1px solid ${C.rule}`,
        borderRadius: 10,
        boxShadow: "0 30px 80px rgba(0,0,0,0.6)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        style={{
          height: CHROME,
          boxSizing: "border-box",
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "0 16px",
          borderBottom: `1px solid ${C.rule}`,
          position: "relative",
        }}
      >
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 12, height: 12, borderRadius: 6, background: C.rule }} />
        ))}
        {title && (
          <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: FONTS.text, fontSize: 18, color: C.fg3 }}>
            {title}
          </div>
        )}
      </div>
      <div style={{ padding: `${PAD_Y}px ${PAD_X}px`, overflow: "hidden", position: "relative", ...bodyStyle }}>{children}</div>
    </div>
  );
}

/** "$ duely --course CP264", typed, with a block cursor. */
export function PromptLine({ command, typed, cursor }: { command: string; typed: number; cursor: boolean }) {
  return (
    <span style={{ color: C.fg1 }}>
      <span style={{ color: C.accent }}>$ </span>
      {command.slice(0, typed)}
      <span style={{ background: cursor ? C.accent : "transparent" }}> </span>
    </span>
  );
}
