import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import captures from "./captures.json";
import { BEAT_FRAMES, beat, FPS, SECTIONS, SONG_START_SECONDS, TOTAL_FRAMES } from "./beats";
import { Captions, ease, onBeat, progress, Section, Stage } from "./motion";
import { CHAR, CHROME, Line, PAD_X, PAD_Y, PromptLine, RevealRow, Window, type Lines, type Piece } from "./Terminal";
import { C, FONTS, KIND_COLOR } from "./theme";

interface Fate {
  summary: string;
  location: string;
  kept: { course: string; title: string; kind: string } | null;
  reason: string;
}
const cap = captures as unknown as {
  width: number;
  main: Lines;
  course: Lines;
  next: Lines;
  json: Lines;
  logo: Lines;
  redacted: string;
  raw: { text: string; event: number }[];
  fates: Fate[];
  tests: Lines;
};
const KEPT = cap.fates.filter((f) => f.kept).length;

/** Characters typed by `frame`, typing evenly between two frames. */
const typed = (frame: number, from: number, to: number, length: number) => Math.floor(progress(frame, from, to) * length);

export function DuelyVideo({ withMusic = true }: { withMusic?: boolean }) {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  // Fit 86 terminal columns across the frame.
  const font = Math.min((width - (vertical ? 60 : 420) - 2 * PAD_X) / (86 * CHAR), vertical ? 30 : 24);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {withMusic && (
        <Audio
          src={staticFile("music.mp3")}
          trimBefore={SONG_START_SECONDS * FPS}
          volume={(f) => interpolate(f, [0, 4, TOTAL_FRAMES - 30, TOTAL_FRAMES], [0, 1, 1, 0], { extrapolateRight: "clamp" })}
        />
      )}
      <Section range={SECTIONS.intro}>
        <Intro vertical={vertical} />
      </Section>
      <Section range={SECTIONS.setup}>
        <Setup vertical={vertical} font={font} />
      </Section>
      <Section range={SECTIONS.raw}>
        <RawFeed vertical={vertical} font={font} />
      </Section>
      <Section range={SECTIONS.engine}>
        <Engine vertical={vertical} font={font} />
      </Section>
      <Section range={SECTIONS.session}>
        <Session vertical={vertical} font={font} />
      </Section>
      <Section range={SECTIONS.stack}>
        <Stack vertical={vertical} />
      </Section>
      <Section range={SECTIONS.end}>
        <EndCard vertical={vertical} />
      </Section>
    </AbsoluteFill>
  );
}

// --- The wordmark ---------------------------------------------------------------------------

function Wordmark({ shown = 5, size, cursor }: { shown?: number; size: number; cursor: boolean }) {
  return (
    <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: size, letterSpacing: "-0.04em", color: C.fg1, display: "flex", alignItems: "center" }}>
      <span style={{ color: C.accent, marginRight: "0.35em" }}>{">"}</span>
      {"duely".slice(0, shown)}
      <span style={{ display: "inline-block", width: "0.55em", height: "0.95em", marginLeft: "0.06em", background: cursor ? C.accent : "transparent" }} />
    </div>
  );
}

function Intro({ vertical }: { vertical: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shown = typed(frame, beat(0.5), beat(3), 5);
  // The track kicks in on beat 4: the wordmark lands with a soft punch.
  const punch = frame >= beat(4) ? 1 + 0.1 * (1 - spring({ frame: frame - beat(4), fps, config: { damping: 12 } })) : 1;
  const tag = spring({ frame: frame - beat(4.5), fps, config: { damping: 20 } });

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 60 }}>
      <div style={{ transform: `scale(${punch})` }}>
        <Wordmark shown={shown} size={vertical ? 150 : 170} cursor={shown < 5 || onBeat(frame)} />
      </div>
      <div
        style={{
          fontFamily: FONTS.text,
          fontWeight: 500,
          fontSize: vertical ? 46 : 44,
          color: C.fg2,
          opacity: tag,
          transform: `translateY(${(1 - tag) * 20}px)`,
          textAlign: "center",
          maxWidth: 900,
        }}
      >
        your Brightspace deadlines, right in your terminal
      </div>
    </AbsoluteFill>
  );
}

// --- Setup: getting the link from Brightspace -------------------------------------------------

const STEPS = ["MyLS", "Calendar", "Subscribe", "All Courses", "Copy link"];

function Setup({ vertical, font }: { vertical: boolean; font: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lineH = font * 1.25;
  const win = spring({ frame: frame - beat(13.5), fps, config: { damping: 200 }, durationInFrames: 14 });
  const url = "https://mylearningspace.wlu.ca/d2l/le/calendar/feed/user/feed.ics?token=";

  const rows: { at: number; h?: number; node: React.ReactNode }[] = [
    { at: beat(14), node: <PromptLine command="duely setup" typed={typed(frame, beat(14.2), beat(15), 11)} cursor={frame < beat(15.5)} /> },
    ...cap.logo.map((l, i) => ({ at: beat(15.5) + i * 2, h: font, node: <Line pieces={l} /> })),
    { at: beat(16.25), node: "" },
    {
      at: beat(16.25),
      node: (
        <>
          <span style={{ fontWeight: 700 }}>Duely needs your Brightspace calendar link.</span>
          <span style={{ color: C.fg2 }}> It's private and personal.</span>
        </>
      ),
    },
    { at: beat(16.75), node: <span style={{ color: C.fg2 }}>  MyLS → Calendar → Subscribe → All Courses → copy the link</span> },
    { at: beat(17.25), node: <span style={{ color: C.fg3 }}>It's saved only on this machine, readable only by you.</span> },
    { at: beat(17.25), node: "" },
    {
      at: beat(18),
      node: (
        <>
          Feed URL: <span style={{ color: C.fg2 }}>{url.slice(0, typed(frame, beat(18.5), beat(18.5) + 8, url.length))}</span>
          {frame >= beat(18.5) + 8 && <span style={{ color: C.fg3 }}>••••••••</span>}
        </>
      ),
    },
    {
      at: beat(20),
      node: (
        <>
          <span style={{ color: C.fg3 }}>Checking {cap.redacted} ... </span>
          {frame >= beat(21) && <span style={{ color: C.green }}>ok</span>}
        </>
      ),
    },
    { at: beat(21.5), node: <span style={{ color: C.green }}>✔ Found 6 deadlines. Saved.</span> },
  ];

  return (
    <>
      <Captions
        vertical={vertical}
        until={SECTIONS.setup[1]}
        cues={[
          { at: 8.5, text: "first, copy your private calendar link from Brightspace" },
          { at: 14, text: "then run duely setup and paste it in" },
          { at: 20, text: "it checks the link works, then saves it only on your machine" },
        ]}
      />
      <Stage vertical={vertical}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 46 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap", justifyContent: "center", maxWidth: vertical ? 1000 : 1600 }}>
            {STEPS.map((s, i) => {
              const t = spring({ frame: frame - beat(9 + i), fps, config: { damping: 14, mass: 0.5 } });
              const last = i === STEPS.length - 1;
              return (
                <div key={s} style={{ display: "flex", alignItems: "center", gap: 14, opacity: t, transform: `translateY(${(1 - t) * 16}px) scale(${0.9 + 0.1 * t})` }}>
                  <div
                    style={{
                      fontFamily: FONTS.text,
                      fontWeight: 600,
                      fontSize: vertical ? 32 : 30,
                      padding: "10px 20px",
                      borderRadius: 3,
                      border: `1px solid ${last ? C.accent : C.rule}`,
                      background: last ? C.accent : C.window,
                      color: last ? C.bg : C.fg1,
                    }}
                  >
                    {s}
                  </div>
                  {!last && <span style={{ fontFamily: FONTS.terminal, fontSize: 30, color: C.fg3 }}>→</span>}
                </div>
              );
            })}
          </div>
          <div style={{ opacity: win, transform: `translateY(${(1 - win) * 40}px)` }}>
            <Window>
              <div style={{ fontFamily: FONTS.terminal, fontSize: font, lineHeight: 1.25, width: 84 * CHAR * font }}>
                {rows.map((r, i) => (
                  <RevealRow key={i} at={r.at} height={r.h ?? lineH}>
                    {r.node}
                  </RevealRow>
                ))}
              </div>
            </Window>
          </div>
        </div>
      </Stage>
    </>
  );
}

// --- The raw feed ----------------------------------------------------------------------------

function RawFeed({ vertical, font }: { vertical: boolean; font: number }) {
  const frame = useCurrentFrame();
  const size = font * 1.05;
  const lineH = size * 1.3;
  const rows = vertical ? 30 : 20;
  const scroll = ease(progress(frame, beat(27), beat(35))) * (cap.raw.length - rows) * lineH;
  const noise = progress(frame, beat(29.5), beat(30.5));

  return (
    <>
      <Captions
        vertical={vertical}
        until={SECTIONS.raw[1]}
        cues={[
          { at: 26.5, text: "under the hood: the raw calendar feed Brightspace sends" },
          { at: 30.5, text: "most of it isn't a real deadline" },
        ]}
      />
      <Stage vertical={vertical}>
        <Window title="feed.ics" bodyStyle={{ height: rows * lineH }}>
          <div style={{ fontFamily: FONTS.terminal, fontSize: size, lineHeight: 1.3, width: 74 * CHAR * size, transform: `translateY(${-scroll}px)` }}>
            {cap.raw.map((l, i) => {
              const fate = cap.fates[l.event];
              const bad = fate && !fate.kept;
              const isSummary = l.text.startsWith("SUMMARY:");
              const [key, ...rest] = l.text.split(":");
              return (
                <div
                  key={i}
                  style={{
                    height: lineH,
                    whiteSpace: "pre",
                    background: bad ? `rgba(255, 97, 97, ${0.1 * noise})` : undefined,
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>
                    <span style={{ color: isSummary ? C.fg2 : C.fg3 }}>{key}</span>
                    {rest.length > 0 && <span style={{ color: C.fg3 }}>:</span>}
                    <span style={{ color: isSummary ? (bad && noise > 0.5 ? C.red : C.fg1) : C.fg3 }}>{rest.join(":")}</span>
                  </span>
                  {isSummary && bad && <span style={{ color: C.red, opacity: noise, paddingRight: 8 }}>✗ {fate.reason}</span>}
                </div>
              );
            })}
          </div>
        </Window>
      </Stage>
    </>
  );
}

// --- The engine: what the rules decide for each event ----------------------------------------

const PIPELINE = ["fetch", "parse", "Brightspace rules", "dedupe", "sort"];
const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

function Engine({ vertical, font }: { vertical: boolean; font: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const size = font * (vertical ? 1.12 : 1.25);
  const lineH = size * 1.55;

  return (
    <>
      <Captions
        vertical={vertical}
        until={SECTIONS.engine[1]}
        cues={[
          { at: 36.5, text: "duely runs every event through Brightspace-specific rules" },
          { at: 43, text: `${cap.fates.length} events in, ${KEPT} real deadlines out` },
        ]}
      />
      <Stage vertical={vertical}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 56 : 40 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", justifyContent: "center", maxWidth: vertical ? 1000 : 1600 }}>
            {PIPELINE.map((p, i) => {
              const on = spring({ frame: frame - beat(37 + i * 0.75), fps, config: { damping: 14, mass: 0.5 } });
              return (
                <div key={p} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <div
                    style={{
                      fontFamily: FONTS.text,
                      fontWeight: 600,
                      fontSize: vertical ? 25 : 28,
                      padding: vertical ? "8px 13px" : "9px 18px",
                      borderRadius: 3,
                      border: `1px solid ${on > 0.5 ? C.accent : C.rule}`,
                      color: on > 0.5 ? C.accent : C.fg3,
                      transform: `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, on))})`,
                    }}
                  >
                    {p}
                  </div>
                  {i < PIPELINE.length - 1 && <span style={{ fontFamily: FONTS.terminal, fontSize: vertical ? 22 : 26, color: C.fg3 }}>→</span>}
                </div>
              );
            })}
          </div>

          <div style={{ fontFamily: FONTS.terminal, fontSize: size }}>
            {cap.fates.map((f, i) => {
              const at = beat(38.5 + i * 0.4);
              const struck = frame >= at + 8;
              return (
                <RevealRow key={i} at={at} height={lineH}>
                  <div style={{ display: "flex", alignItems: "center", gap: size * 0.8 }}>
                    <span style={{ width: `${vertical ? 26 : 34}ch`, display: "inline-block" }}>
                      <span style={{ color: f.kept ? C.fg2 : C.fg3, textDecoration: !f.kept && struck ? "line-through" : undefined }}>
                        {clip(f.summary, vertical ? 26 : 34)}
                      </span>
                    </span>
                    <span style={{ color: C.fg3 }}>→</span>
                    {f.kept ? (
                      <span>
                        <span style={{ fontWeight: 700, color: C.fg1 }}>{f.kept.course.padEnd(6)}</span>{" "}
                        <span style={{ color: C.fg1, display: "inline-block", width: `${vertical ? 14 : 22}ch` }}>{clip(f.kept.title, vertical ? 14 : 22)}</span>{" "}
                        <span style={{ color: KIND_COLOR[f.kept.kind] }}>{f.kept.kind}</span>
                      </span>
                    ) : (
                      <span style={{ color: C.red, opacity: struck ? 1 : 0.4 }}>✗ {f.reason}</span>
                    )}
                  </div>
                </RevealRow>
              );
            })}
          </div>
        </div>
      </Stage>
    </>
  );
}

// --- The session: one terminal window, commands scroll like a real one -----------------------

interface Entry {
  command: string;
  /** Beat typing starts. */
  at: number;
  /** Beat Enter is pressed. */
  enter: number;
  output: Lines;
  /** Frames between output lines appearing. */
  gap?: number;
}

const ENTRIES: Entry[] = [
  { command: "duely", at: 48.5, enter: 50, output: cap.main },
  { command: "duely --course CP264", at: 64, enter: 65.5, output: cap.course },
  { command: "duely --next", at: 70, enter: 71.5, output: cap.next },
  { command: "duely --json", at: 74, enter: 75.5, output: cap.json, gap: 1 },
  {
    command: "duely config",
    at: 80,
    enter: 81.5,
    output: [
      [{ text: "config: ~/.config/duely/config.json" }],
      [{ text: "feed:   " }, { text: cap.redacted, fg: C.accent }, { text: " (from config)", fg: C.fg3 }],
    ],
  },
  { command: "npm test", at: 85, enter: 86.5, output: cap.tests, gap: 2 },
];
const FOCUS_ENTRY = 0;
const FOCUS_LINE = 7; // "Assignment 04 ... in 5h"

function Session({ vertical, font }: { vertical: boolean; font: number }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lineH = font * 1.25;
  const maxRows = vertical ? 32 : 24;

  // Every row of the session, with the frame it appears on.
  const rows: { at: number; entry: number; line: number; node: React.ReactNode }[] = [];
  ENTRIES.forEach((e, ei) => {
    const start = beat(e.at);
    const enter = beat(e.enter);
    rows.push({
      at: start,
      entry: ei,
      line: -1,
      node: (
        <PromptLine
          command={e.command}
          typed={typed(frame, start + 2, start + Math.round(BEAT_FRAMES), e.command.length)}
          cursor={frame < enter && (frame < start + BEAT_FRAMES || onBeat(frame))}
        />
      ),
    });
    e.output.forEach((l: Piece[], li) => rows.push({ at: enter + 2 + li * (e.gap ?? 2), entry: ei, line: li, node: <Line pieces={l} /> }));
    rows.push({ at: enter + 2 + e.output.length * (e.gap ?? 2), entry: ei, line: -2, node: "" });
  });

  // Scroll so the newest row stays in view, smoothed over the last 12 frames so it glides.
  const target = (f: number) => Math.max(0, rows.filter((r) => r.at <= f).length - maxRows) * lineH;
  let scroll = 0;
  for (let k = 0; k < 12; k++) scroll += target(frame - k);
  scroll /= 12;

  // The zoom on "in 5h": push in, dim everything else, hold, then ease back out.
  const zin = spring({ frame: frame - beat(58), fps, config: { damping: 200 }, durationInFrames: 12 });
  const zout = spring({ frame: frame - beat(62.5), fps, config: { damping: 200 }, durationInFrames: 12 });
  const punch = zin - zout;
  const focusIndex = rows.findIndex((r) => r.entry === FOCUS_ENTRY && r.line === FOCUS_LINE);
  const originX = PAD_X + 83 * CHAR * font;
  const originY = CHROME + PAD_Y + (focusIndex + 0.5) * lineH - scroll;
  const zoom = 1 + (vertical ? 0.6 : 0.5) * punch;

  return (
    <>
      <Captions
        vertical={vertical}
        until={SECTIONS.session[1]}
        cues={[
          { at: 48.5, text: "then, any time, just run duely" },
          { at: 52, text: "every deadline, grouped by course, colored by urgency" },
          { at: 58, text: "Assignment 04: due in 5 hours" },
          { at: 64, text: "filter down to one course" },
          { at: 70, text: "or just ask for the next thing due" },
          { at: 74, text: "or get JSON to plug into your own scripts" },
          { at: 80, text: "your private link is never printed, logged or uploaded" },
          { at: 85, text: "86 automated tests check every change, on Linux and Windows" },
        ]}
      />
      <Stage vertical={vertical}>
        <Window style={{ transform: `scale(${zoom})`, transformOrigin: `${originX}px ${originY}px` }} bodyStyle={{ height: maxRows * lineH }}>
          <div style={{ fontFamily: FONTS.terminal, fontSize: font, lineHeight: 1.25, width: 85 * CHAR * font, transform: `translateY(${-scroll}px)` }}>
            {rows.map((r, i) => (
              <RevealRow key={i} at={r.at} height={lineH} dim={r.entry === FOCUS_ENTRY && r.line !== FOCUS_LINE ? punch : 0}>
                {r.node}
              </RevealRow>
            ))}
          </div>
        </Window>
      </Stage>
    </>
  );
}

// --- The stack and the end card --------------------------------------------------------------

const STACK = ["TypeScript", "Node.js", "React + Ink", "node-ical", "vitest", "GitHub Actions"];

function Stack({ vertical }: { vertical: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <>
      <Captions vertical={vertical} until={SECTIONS.stack[1]} cues={[{ at: 92.5, text: "built from scratch with" }]} />
      <Stage vertical={vertical}>
        <div style={{ display: "grid", gridTemplateColumns: vertical ? "1fr 1fr" : "1fr 1fr 1fr", gap: 22 }}>
          {STACK.map((s, i) => {
            const t = spring({ frame: frame - beat(93 + i * 0.5), fps, config: { damping: 13, mass: 0.5 } });
            return (
              <div
                key={s}
                style={{
                  fontFamily: FONTS.text,
                  fontWeight: 600,
                  fontSize: vertical ? 40 : 38,
                  textAlign: "center",
                  padding: "22px 30px",
                  borderRadius: 3,
                  border: `1px solid ${C.rule}`,
                  background: C.window,
                  color: C.fg1,
                  opacity: t,
                  transform: `translateY(${(1 - t) * 24}px) scale(${0.92 + 0.08 * t})`,
                }}
              >
                {s}
              </div>
            );
          })}
        </div>
      </Stage>
    </>
  );
}

function EndCard({ vertical }: { vertical: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = beat(SECTIONS.end[0]);
  const l1 = spring({ frame: frame - (start + Math.round(BEAT_FRAMES * 1.5)), fps, config: { damping: 20 } });
  const l2 = spring({ frame: frame - (start + Math.round(BEAT_FRAMES * 2.5)), fps, config: { damping: 20 } });

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 70 }}>
      <Wordmark size={vertical ? 140 : 160} cursor={onBeat(frame)} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, fontFamily: FONTS.text, fontSize: vertical ? 44 : 40 }}>
        <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 16}px)`, color: C.fg1 }}>
          <span style={{ color: C.accent }}>$ </span>npm i -g duely-cli
        </div>
        <div style={{ opacity: l2, transform: `translateY(${(1 - l2) * 16}px)`, color: C.fg3 }}>github.com/KVS-ALT/Duely</div>
      </div>
    </AbsoluteFill>
  );
}
