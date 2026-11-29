import { Box, Text } from "ink";
import { blockWord } from "./blockLetters.js";
import { palette } from "./theme.js";

const DUE = blockWord("due");
const LY = blockWord("ly");

/**
 * The big wordmark: "due" as dark letters on a marigold highlighter block, "ly" in plain light text.
 * Shown on --help and during first-run setup, not on every run.
 */
export function Logo({ tagline = true }: { tagline?: boolean }) {
  return (
    <Box flexDirection="column" paddingX={1}>
      {DUE.map((row, i) => (
        <Box key={i}>
          <Text backgroundColor={palette.accent} color={palette.ink950}>
            {` ${row} `}
          </Text>
          <Text color={palette.fg1}>{row.length ? ` ${LY[i]}` : ""}</Text>
          {tagline && i === 2 && <Text color={palette.fg3}>   see what's due.</Text>}
        </Box>
      ))}
    </Box>
  );
}

/** The one-line version for the everyday view: [due]ly. */
export function Wordmark() {
  return (
    <Text bold>
      <Text backgroundColor={palette.accent} color={palette.ink950}>
        due
      </Text>
      <Text color={palette.fg1}>ly</Text>
    </Text>
  );
}
