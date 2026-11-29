// Timing for the video, measured from the song (Megumi Fushiguro's theme, from 1:00):
// about 123 BPM, first beat 0.05s in, and the track kicks in hard around beat 4 (~2s).
export const FPS = 30;
export const BPM = 123;
export const SONG_START_SECONDS = 60;
const FIRST_BEAT = 0.05;
export const BEAT_FRAMES = (60 / BPM) * FPS;

/** The frame a given beat lands on. Fractions are fine (beat(2.5) = halfway between beats 2 and 3). */
export const beat = (n: number) => Math.round((FIRST_BEAT + (n * 60) / BPM) * FPS);

/** How many frames have passed since the most recent beat (used to flash things on the beat). */
export function sinceBeat(frame: number): number {
  const t = frame - FIRST_BEAT * FPS;
  return t < 0 ? Infinity : t % BEAT_FRAMES;
}

// The story, in beats.
export const SECTIONS = {
  intro: [0, 8], //       logo
  setup: [8, 26], //      get your link from Brightspace, run duely setup
  raw: [26, 36], //       the raw feed Brightspace actually sends
  engine: [36, 48], //    what duely's rules do with it
  session: [48, 92], //   duely, filters, --next, --json, privacy, tests
  stack: [92, 98], //     what it's built with
  end: [98, 106], //      wordmark, install, repo
} as const;

export const TOTAL_FRAMES = beat(SECTIONS.end[1]);
