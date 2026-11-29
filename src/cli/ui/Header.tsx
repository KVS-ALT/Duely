import { Box, Spacer, Text } from "ink";
import Gradient from "ink-gradient";
import { urgency, type Urgency } from "../../core/filter.js";
import type { Deadline } from "../../core/types.js";
import { clock } from "./format.js";
import { palette, wordmarkGradient } from "./theme.js";

interface Props {
  deadlines: Deadline[];
  now: Date;
  days: number;
  course?: string;
}

/** The rounded box at the top: wordmark, clock, and a summary of how urgent things are. */
export function Header({ deadlines, now, days, course }: Props) {
  const count = (u: Urgency) => deadlines.filter((d) => urgency(d.due, now) === u).length;
  const urgent = count("urgent");
  const soon = count("soon");
  const later = count("later");
  const n = deadlines.length;

  return (
    <Box borderStyle="round" borderColor={palette.mauve} paddingX={2} flexDirection="column">
      <Box>
        <Gradient colors={wordmarkGradient}>
          <Text bold>✦ duely</Text>
        </Gradient>
        <Text color={palette.dim}>  see what's due</Text>
        <Spacer />
        <Text color={palette.dim}>{clock(now)}</Text>
      </Box>

      <Box marginTop={1}>
        <Text bold>
          {n} deadline{n === 1 ? "" : "s"}
        </Text>
        <Text>
          {" "}in the next {days} day{days === 1 ? "" : "s"}
          {course ? ` for ${course.toUpperCase()}` : ""}
        </Text>
      </Box>

      {n > 0 && (
        <Box gap={3}>
          {urgent > 0 && <Text color={palette.red}>● {urgent} within 24h</Text>}
          {soon > 0 && <Text color={palette.yellow}>● {soon} within 3 days</Text>}
          {later > 0 && <Text color={palette.dim}>● {later} later</Text>}
        </Box>
      )}
    </Box>
  );
}
