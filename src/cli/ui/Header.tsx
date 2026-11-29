import { Box, Spacer, Text } from "ink";
import { urgency, type Urgency } from "../../core/filter.js";
import type { Deadline } from "../../core/types.js";
import { clock } from "./format.js";
import { Wordmark } from "./Logo.js";
import { palette, urgencyColor } from "./theme.js";

interface Props {
  deadlines: Deadline[];
  now: Date;
  days: number;
  course?: string;
}

/** The top of the screen: wordmark and clock, then a one-line summary of how urgent things are. */
export function Header({ deadlines, now, days, course }: Props) {
  const count = (u: Urgency) => deadlines.filter((d) => urgency(d.due, now) === u).length;
  const urgent = count("urgent");
  const soon = count("soon");
  const later = count("later");
  const n = deadlines.length;

  return (
    <Box borderStyle="single" borderColor={palette.ink700} paddingX={1} flexDirection="column">
      <Box>
        <Wordmark />
        <Text color={palette.fg3}>  see what's due.</Text>
        <Spacer />
        <Text color={palette.fg3}>{clock(now)}</Text>
      </Box>

      <Box marginTop={1}>
        <Text color={palette.fg1} bold>
          {n} deadline{n === 1 ? "" : "s"}
        </Text>
        <Text color={palette.fg2}>
          {" "}in the next {days} day{days === 1 ? "" : "s"}
          {course ? ` for ${course.toUpperCase()}` : ""}
        </Text>
        <Spacer />
        <Box gap={2}>
          {urgent > 0 && <Text color={urgencyColor.urgent}>● {urgent} within 24h</Text>}
          {soon > 0 && <Text color={urgencyColor.soon}>● {soon} within 3 days</Text>}
          {later > 0 && <Text color={urgencyColor.later}>● {later} later</Text>}
        </Box>
      </Box>
    </Box>
  );
}
