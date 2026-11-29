/*
 * The duely wordmark, drawn in block letters 4 terminal rows tall.
 *
 * Each letter is designed on a small pixel grid ("#" = filled). A terminal character
 * is about twice as tall as it is wide, so each character holds two pixels stacked
 * vertically, using half blocks: ▀ (top filled), ▄ (bottom filled), █ (both).
 * 8 pixel rows → 4 terminal rows.
 */

const GLYPHS: Record<string, string[]> = {
  d: ["...#", "...#", ".###", "#..#", "#..#", ".###", "....", "...."],
  u: ["....", "....", "#..#", "#..#", "#..#", ".###", "....", "...."],
  e: ["....", "....", ".##.", "####", "#...", ".###", "....", "...."],
  l: ["#.", "#.", "#.", "#.", "#.", ".#", "..", ".."],
  y: ["....", "....", "#..#", "#..#", "#..#", ".###", "...#", "###."],
};

/** Packs pairs of pixel rows into half-block characters. */
function toHalfBlocks(pixelRows: string[]): string[] {
  const rows: string[] = [];
  for (let r = 0; r < pixelRows.length; r += 2) {
    const top = pixelRows[r]!;
    const bottom = pixelRows[r + 1] ?? "";
    let line = "";
    for (let c = 0; c < top.length; c++) {
      const t = top[c] === "#";
      const b = bottom[c] === "#";
      line += t && b ? "█" : t ? "▀" : b ? "▄" : " ";
    }
    rows.push(line);
  }
  return rows;
}

/** Draws a word: letters side by side, one blank pixel column between them. */
export function blockWord(word: string): string[] {
  const pixelRows = Array.from({ length: 8 }, (_, r) =>
    [...word].map((ch) => GLYPHS[ch]![r]).join("."),
  );
  return toHalfBlocks(pixelRows);
}
