import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { beat, sinceBeat } from "./beats";
import { C, FONTS } from "./theme";

/** 0 → 1 with a soft spring, starting at `at`. */
export function useRise(at: number, damping = 18) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, mass: 0.6 } });
}

/** Clamped linear 0 → 1 between two frames. */
export const progress = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Smooth ease in-out, for camera moves and scrolling. */
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** The cursor is solid for 7 frames after each beat, so it blinks to the music. */
export const onBeat = (frame: number) => sinceBeat(frame) < 7;

/**
 * One chapter of the video. Fades and lifts in over its first frames, drifts slightly closer
 * while it's on screen, then fades and lifts out, overlapping the next section, so there are no hard cuts.
 */
export function Section({ range, children }: { range: readonly [number, number]; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const from = beat(range[0]);
  const to = beat(range[1]);
  if (frame < from - 6 || frame > to + 6) return null;

  const enter = spring({ frame: frame - (from - 6), fps, config: { damping: 200 }, durationInFrames: 14 });
  const exit = spring({ frame: frame - (to - 6), fps, config: { damping: 200 }, durationInFrames: 12 });
  const drift = 1 + 0.025 * ease(progress(frame, from, to));
  const visible = enter * (1 - exit);

  return (
    <AbsoluteFill
      style={{
        opacity: visible,
        transform: `translateY(${(1 - enter) * 40 - exit * 40}px) scale(${drift * (0.97 + 0.03 * enter)})`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

export interface CaptionCue {
  /** Beat the caption appears on. */
  at: number;
  text: string;
}

/**
 * Captions for a section. Each one rises in word by word, and fades up and away just before
 * the next one arrives (or the section ends), so they never snap.
 */
export function Captions({ cues, until, vertical }: { cues: CaptionCue[]; until: number; vertical: boolean }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        position: "absolute",
        top: vertical ? 110 : 70,
        left: 0,
        right: 0,
        height: vertical ? 140 : 70,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        zIndex: 5,
      }}
    >
      {cues.map((cue, i) => {
        const start = beat(cue.at);
        const end = beat(i + 1 < cues.length ? cues[i + 1]!.at : until);
        if (frame < start || frame > end + 2) return null;
        const out = spring({ frame: frame - (end - 8), fps, config: { damping: 200 }, durationInFrames: 9 });
        const words = cue.text.split(" ");
        return (
          <div
            key={cue.text}
            style={{
              position: "absolute",
              maxWidth: vertical ? 920 : 1500,
              textAlign: "center",
              fontFamily: FONTS.text,
              fontWeight: 600,
              fontSize: vertical ? 48 : 44,
              lineHeight: 1.25,
              color: C.fg1,
              opacity: 1 - out,
              transform: `translateY(${-out * 18}px)`,
            }}
          >
            {words.map((w, j) => {
              const t = spring({ frame: frame - start - j * 2, fps, config: { damping: 16, mass: 0.5 } });
              return (
                <span key={j} style={{ display: "inline-block", opacity: t, transform: `translateY(${(1 - t) * 22}px)`, whiteSpace: "pre" }}>
                  {w + (j < words.length - 1 ? " " : "")}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

/** Centers its children in the space below the captions. */
export function Stage({ vertical, children }: { vertical: boolean; children: React.ReactNode }) {
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: vertical ? 170 : 90 }}>
      {children}
    </AbsoluteFill>
  );
}
