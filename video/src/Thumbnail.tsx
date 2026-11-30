import { AbsoluteFill } from "remotion";
import captures from "./captures.json";
import type { Lines } from "./Terminal";
import { C, FONTS } from "./theme";

// The block logo, captured from the real CLI (dark letters on the sky-blue highlight).
const LOGO = (captures as unknown as { logo: Lines }).logo;

/** The real half-block "duely" logo, drawn big. Tagline stripped: the thumbnail has its own text. */
function BlockLogo({ size }: { size: number }) {
  return (
    // The captured logo starts with one column of padding; pull it back so it lines up with the text below.
    <div style={{ fontFamily: FONTS.terminal, fontSize: size, lineHeight: 1, whiteSpace: "pre", marginLeft: "-0.602em" }}>
      {LOGO.map((line, i) => (
        <div key={i} style={{ height: size }}>
          {line.map((p, j) =>
            p.text.includes("see what") ? null : (
              <span key={j} style={{ color: p.fg ?? C.fg1, background: p.bg, fontWeight: 700 }}>
                {p.text.replace(/\s+$/, j === line.length - 1 ? "" : p.text.match(/\s+$/)?.[0] ?? "")}
              </span>
            ),
          )}
        </div>
      ))}
    </div>
  );
}

// Real rows from the demo feed, retyped big so they read on a phone.
const ROWS = [
  { dot: C.orange, course: "CP264", title: "Assignment 04", left: "in 5h" },
  { dot: C.orange, course: "CP213", title: "Project Milestone 2", left: "in 20h" },
  { dot: C.accent, course: "MA238", title: "Problem Set 5", left: "in 2d 10h" },
  { dot: C.green, course: "CP213", title: "Quiz 6 (Week 7)", left: "in 4d" },
];

function Rows({ size }: { size: number }) {
  return (
    <div style={{ fontFamily: FONTS.terminal, fontSize: size, lineHeight: 1.7, whiteSpace: "pre" }}>
      {ROWS.map((r, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center" }}>
          <span style={{ color: r.dot, width: "1.6em" }}>●</span>
          <span style={{ color: C.fg1, fontWeight: 700, width: "4.2em" }}>{r.course}</span>
          <span style={{ color: i === 0 ? C.fg1 : C.fg2, flex: 1 }}>{r.title}</span>
          <span style={{ color: r.dot, fontWeight: 700 }}>{r.left}</span>
        </div>
      ))}
    </div>
  );
}

function TerminalCard({ children, width, promptSize = 34 }: { children: React.ReactNode; width: number; promptSize?: number }) {
  const s = promptSize / 34; // scale the window chrome with the text
  return (
    <div style={{ width, background: C.window, border: `2px solid ${C.rule}`, borderRadius: 14 * s }}>
      <div style={{ display: "flex", gap: 10 * s, padding: `${18 * s}px ${22 * s}px`, borderBottom: `2px solid ${C.rule}` }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 16 * s, height: 16 * s, borderRadius: 8 * s, background: C.rule }} />
        ))}
      </div>
      <div style={{ padding: `${26 * s}px ${34 * s}px ${30 * s}px` }}>
        <div style={{ fontFamily: FONTS.terminal, fontSize: promptSize, marginBottom: 18 * s, color: C.fg1 }}>
          <span style={{ color: C.brand }}>$ </span>duely
        </div>
        {children}
      </div>
    </div>
  );
}

/** Direction A: the poster. Huge pixel logo, a plain-spoken line, the real output underneath. */
export function ThumbA() {
  return (
    <AbsoluteFill style={{ background: C.bg, padding: "110px 70px 90px", flexDirection: "column", justifyContent: "space-between" }}>
      <div>
        <BlockLogo size={64} />
        <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 70, lineHeight: 1.1, letterSpacing: "-0.04em", color: C.fg1, marginTop: 70 }}>
          my D2L deadlines,
          <br />
          in my <span style={{ color: C.brand }}>terminal.</span>
        </div>
      </div>
      <TerminalCard width={940}>
        <Rows size={34} />
      </TerminalCard>
      <div style={{ fontFamily: FONTS.text, fontWeight: 600, fontSize: 34, color: C.fg3 }}>
        <span style={{ color: C.brand }}>$</span> npx cli-duely --demo
      </div>
    </AbsoluteFill>
  );
}

/** Direction A, wide (1280×640): GitHub's social preview, the card shown when the repo link is shared. */
export function ThumbAWide() {
  return (
    <AbsoluteFill style={{ background: C.bg, padding: "0 64px", flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
        <BlockLogo size={36} />
        <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 44, lineHeight: 1.12, letterSpacing: "-0.04em", color: C.fg1 }}>
          my D2L deadlines,
          <br />
          in my <span style={{ color: C.brand }}>terminal.</span>
        </div>
        <div style={{ fontFamily: FONTS.text, fontWeight: 600, fontSize: 24, color: C.fg3 }}>
          <span style={{ color: C.brand }}>$</span> npx cli-duely --demo
        </div>
      </div>
      <TerminalCard width={560} promptSize={22}>
        <Rows size={21} />
      </TerminalCard>
    </AbsoluteFill>
  );
}

/** Direction B: the number. One giant countdown is the hook; everything else stays quiet. */
export function ThumbB() {
  return (
    <AbsoluteFill style={{ background: C.bg, padding: "120px 74px 100px", flexDirection: "column", justifyContent: "space-between" }}>
      <BlockLogo size={50} />
      <div>
        <div style={{ fontFamily: FONTS.terminal, fontSize: 44, color: C.fg2, whiteSpace: "pre", marginTop: 40 }}>
          <span style={{ color: C.orange }}>●</span> <span style={{ color: C.fg1, fontWeight: 700 }}>CP264</span> Assignment 04
        </div>
        <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 300, lineHeight: 0.92, letterSpacing: "-0.06em", color: C.orange, marginTop: 30 }}>
          in
          <br />
          5h
        </div>
        <div style={{ height: 14, background: C.rule, marginTop: 44, borderRadius: 2 }}>
          <div style={{ width: "88%", height: "100%", background: C.orange, borderRadius: 2 }} />
        </div>
      </div>
      <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: 60, lineHeight: 1.12, letterSpacing: "-0.04em", color: C.fg1 }}>
        so I put my deadlines
        <br />
        in my <span style={{ color: C.brand }}>terminal.</span>
      </div>
    </AbsoluteFill>
  );
}
