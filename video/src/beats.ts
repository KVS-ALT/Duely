// Timing for the video, measured from the song (Megumi Fushiguro's theme, from 1:00):
// about 123 BPM, first beat 0.05s in, and the track kicks in hard around beat 4 (~2s).
export const FPS = 30;
export const BPM = 123;
export const SONG_START_SECONDS = 60;
const FIRST_BEAT = 0.05;

/** The frame a given beat lands on. Fractions are fine (beat(2.5) = halfway between beats 2 and 3). */
export const beat = (n: number) => Math.round((FIRST_BEAT + (n * 60) / BPM) * FPS);

/** How many frames have passed since the most recent beat (used to flash things on the beat). */
export function sinceBeat(frame: number): number {
  const period = (60 / BPM) * FPS;
  const t = frame - FIRST_BEAT * FPS;
  return t < 0 ? Infinity : t % period;
}

// Scene boundaries, in beats.
export const SCENES = {
  intro: [0, 8],
  table: [8, 24],
  course: [24, 30],
  next: [30, 34],
  logo: [34, 38],
  end: [38, 46],
} as const;

export const TOTAL_FRAMES = beat(SCENES.end[1]);
