import { AbsoluteFill, Audio, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import captures from "./captures.json";
import { beat, BPM, FPS, SCENES, sinceBeat, SONG_START_SECONDS, TOTAL_FRAMES } from "./beats";
import { Prompt, TerminalText, Window, type Lines } from "./Terminal";
import { C, FONTS } from "./theme";

const cap = captures as unknown as { width: number; main: Lines; course: Lines; next: Lines; logo: Lines };

/** Characters of `text` typed by `frame`, typing evenly between two frames. */
const typed = (frame: number, from: number, to: number, length: number) =>
  Math.floor(interpolate(frame, [from, to], [0, length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

/** The cursor is solid for 7 frames after each beat: it blinks to the music. */
const onBeat = (frame: number) => sinceBeat(frame) < 7;

export function DuelyVideo({ withMusic = true }: { withMusic?: boolean }) {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  // Fit 86 terminal columns into the frame (DejaVu Sans Mono characters are 0.602em wide).
  const termFont = Math.min((width - (vertical ? 80 : 240) - 54) / (86 * 0.602), vertical ? 30 : 26);

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {withMusic && (
        <Audio
          src={staticFile("music.mp3")}
          trimBefore={SONG_START_SECONDS * FPS}
          volume={(f) => interpolate(f, [0, 4, TOTAL_FRAMES - 24, TOTAL_FRAMES], [0, 1, 1, 0], { extrapolateRight: "clamp" })}
        />
      )}

      <Scene range={SCENES.intro}>
        <Wordmark from={0} caption="your Brightspace deadlines, in your terminal." vertical={vertical} />
      </Scene>

      <Scene range={SCENES.table}>
        <TableScene termFont={termFont} vertical={vertical} />
      </Scene>

      <Scene range={SCENES.course}>
        <CommandScene
          from={beat(SCENES.course[0])}
          command="duely --course CP264"
          output={cap.course}
          caption="filter down to one course"
          termFont={termFont}
          vertical={vertical}
        />
      </Scene>

      <Scene range={SCENES.next}>
        <CommandScene
          from={beat(SCENES.next[0])}
          command="duely --next"
          output={cap.next}
          caption="or just the next thing due"
          termFont={termFont * (vertical ? 2.1 : 1.7)}
          vertical={vertical}
          typeBeats={1}
        />
      </Scene>

      <Scene range={SCENES.logo}>
        <CommandScene
          from={beat(SCENES.logo[0])}
          command="duely --help"
          output={cap.logo}
          caption="built with TypeScript + Ink"
          termFont={termFont * (vertical ? 1.95 : 1.7)}
          vertical={vertical}
          lineHeight={1}
          typeBeats={1}
        />
      </Scene>

      <Scene range={SCENES.end}>
        <EndCard from={beat(SCENES.end[0])} vertical={vertical} />
      </Scene>

      <Wipe at={beat(SCENES.table[0])} />
      <Wipe at={beat(SCENES.end[0])} />
    </AbsoluteFill>
  );
}

/** Shows its children only between two beats. Inside, useCurrentFrame() still counts from the video start. */
function Scene({ range, children }: { range: readonly [number, number]; children: React.ReactNode }) {
  const from = beat(range[0]);
  return (
    <Sequence from={from} durationInFrames={beat(range[1]) - from} layout="none">
      {children}
    </Sequence>
  );
}

/** Global frame inside a Sequence: Remotion's frame is local, so add the Sequence's start back. */
function useGlobalFrame(from: number) {
  return useCurrentFrame() + from;
}

/** A marigold block sweeping across the screen between scenes, like a giant cursor. */
function Wipe({ at }: { at: number }) {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  if (frame < at - 5 || frame > at + 5) return null;
  const x = interpolate(frame, [at - 5, at + 5], [-width, width]);
  return <AbsoluteFill style={{ background: C.accent, transform: `translateX(${x}px)` }} />;
}

function Caption({ text, shownAt, frame, vertical }: { text: string; shownAt: number; frame: number; vertical: boolean }) {
  const chars = typed(frame, shownAt, shownAt + Math.min(18, text.length), text.length);
  return (
    <div
      style={{
        fontFamily: FONTS.text,
        fontWeight: 600,
        fontSize: vertical ? 46 : 42,
        color: C.fg1,
        textAlign: "center",
        minHeight: "1.4em",
        padding: "0 60px",
      }}
    >
      {text.slice(0, chars)}
    </div>
  );
}

/** "> duely█" in Martian Mono, typed in, then punching on the beat where the track kicks in. */
function Wordmark({ from, caption, vertical }: { from: number; caption: string; vertical: boolean }) {
  const frame = useGlobalFrame(from);
  const { fps } = useVideoConfig();
  const word = "duely";
  const shown = typed(frame, beat(0.5), beat(3), word.length);
  const hit = beat(4);
  const punch = frame >= hit ? 1 + 0.12 * (1 - spring({ frame: frame - hit, fps, config: { damping: 14 } })) : 1;
  const typing = shown < word.length;
  const size = vertical ? 150 : 170;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 56 }}>
      <div
        style={{
          fontFamily: FONTS.display,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: "-0.04em",
          color: C.fg1,
          display: "flex",
          alignItems: "center",
          transform: `scale(${punch})`,
        }}
      >
        <span style={{ color: C.accent, marginRight: "0.35em" }}>{">"}</span>
        {word.slice(0, shown)}
        <span
          style={{
            display: "inline-block",
            width: "0.55em",
            height: "0.95em",
            marginLeft: "0.06em",
            background: typing || onBeat(frame) ? C.accent : "transparent",
          }}
        />
      </div>
      <Caption text={caption} shownAt={beat(4.5)} frame={frame} vertical={vertical} />
    </AbsoluteFill>
  );
}

/** `$ duely`, the full table revealing line by line, a slow push-in, then a zoom punch on "in 5h". */
function TableScene({ termFont, vertical }: { termFont: number; vertical: boolean }) {
  const from = beat(SCENES.table[0]);
  const frame = useGlobalFrame(from);
  const { fps } = useVideoConfig();
  const command = "duely";
  const enter = beat(10);
  const visible = frame < enter ? 0 : Math.floor((frame - enter) / (beat(10.4) - beat(10))) + 1;

  // Slow push-in while the table fills, then the punch.
  const push = interpolate(frame, [enter, beat(20)], [1, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const punchIn = spring({ frame: frame - beat(20), fps, config: { damping: 200 }, durationInFrames: 8 });
  const punchOut = spring({ frame: frame - beat(23.25), fps, config: { damping: 200 }, durationInFrames: 6 });
  const punch = punchIn - punchOut;
  const zoom = push + (vertical ? 0.55 : 0.45) * punch;

  // Anchor the zoom at the right end of the "Assignment 04" row, so "in 5h" stays on screen as it grows.
  // That's line 7 of the output; the prompt line sits above it.
  const FOCUS = 7;
  const lineH = termFont * 1.25;
  const originX = 26 + 83 * termFont * 0.602;
  const originY = 41 + 22 + (1 + FOCUS + 0.5) * lineH;

  const captionText =
    frame < beat(16) ? "every deadline from Brightspace, by course" : frame < beat(20) ? "colored by how soon it's due" : "Assignment 04, due in 5 hours";
  const captionAt = frame < beat(16) ? beat(11) : frame < beat(20) ? beat(16) : beat(20);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: vertical ? 70 : 40 }}>
      <div style={{ zIndex: 2, width: "100%" }}>
        <Caption key={captionText} text={captionText} shownAt={captionAt} frame={frame} vertical={vertical} />
      </div>
      <Window style={{ transform: `scale(${zoom})`, transformOrigin: `${originX}px ${originY}px` }}>
        <Prompt command={command} typed={typed(frame, beat(8.5), beat(9.5), command.length)} fontSize={termFont} cursorOn={frame < enter && (frame < beat(9.5) || onBeat(frame))} />
        <TerminalText lines={cap.main} visible={visible} fontSize={termFont} focus={FOCUS} dim={punch} />
      </Window>
    </AbsoluteFill>
  );
}

/** A command typed in, then its output revealed quickly. */
function CommandScene({
  from,
  command,
  output,
  caption,
  termFont,
  vertical,
  lineHeight = 1.25,
  typeBeats = 1.5,
}: {
  from: number;
  command: string;
  output: Lines;
  caption: string;
  termFont: number;
  vertical: boolean;
  lineHeight?: number;
  typeBeats?: number;
}) {
  const frame = useGlobalFrame(from);
  const beatFrames = (60 / BPM) * FPS;
  const start = from + 2;
  const typedEnd = start + Math.round(typeBeats * beatFrames);
  const pressed = typedEnd + Math.round(0.5 * beatFrames);
  const visible = frame < pressed ? 0 : Math.floor((frame - pressed) / 3) + 1;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: vertical ? 70 : 40 }}>
      <Caption text={caption} shownAt={from + 3} frame={frame} vertical={vertical} />
      <Window>
        <Prompt command={command} typed={typed(frame, start, typedEnd, command.length)} fontSize={termFont} cursorOn={frame < pressed && (frame < typedEnd || onBeat(frame))} />
        <TerminalText lines={output} visible={visible} fontSize={termFont} lineHeight={lineHeight} />
      </Window>
    </AbsoluteFill>
  );
}

/** The end: wordmark, install command, repo. */
function EndCard({ from, vertical }: { from: number; vertical: boolean }) {
  const frame = useGlobalFrame(from);
  const size = vertical ? 130 : 150;
  const fadeOut = interpolate(frame, [TOTAL_FRAMES - 10, TOTAL_FRAMES], [1, 0], { extrapolateLeft: "clamp" });
  const line2 = frame >= beat(SCENES.end[0] + 2);
  const line3 = frame >= beat(SCENES.end[0] + 3);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 64, opacity: fadeOut }}>
      <div style={{ fontFamily: FONTS.display, fontWeight: 800, fontSize: size, letterSpacing: "-0.04em", color: C.fg1, display: "flex", alignItems: "center" }}>
        <span style={{ color: C.accent, marginRight: "0.35em" }}>{">"}</span>
        duely
        <span style={{ display: "inline-block", width: "0.55em", height: "0.95em", marginLeft: "0.06em", background: onBeat(frame) ? C.accent : "transparent" }} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, fontFamily: FONTS.text, fontSize: vertical ? 44 : 40 }}>
        <div style={{ opacity: line2 ? 1 : 0, color: C.fg1 }}>
          <span style={{ color: C.accent }}>$ </span>npm i -g duely-cli
        </div>
        <div style={{ opacity: line3 ? 1 : 0, color: C.fg3 }}>github.com/KVS-ALT/Duely</div>
      </div>
    </AbsoluteFill>
  );
}
