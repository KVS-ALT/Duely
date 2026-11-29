import { Box, Text } from "ink";
import Link from "ink-link";
import { urgency, type CourseGroup as Group } from "../../core/filter.js";
import { timeLeft } from "../../core/time.js";
import type { Deadline } from "../../core/types.js";
import { barCells, dueParts } from "./format.js";
import { kindLabel, palette, urgencyColor } from "./theme.js";

const BAR_WIDTH = 10;

export interface RowOptions {
  now: Date;
  days: number;
  /** Make titles clickable links to the LMS (in terminals that support it). */
  links: boolean;
  /** Hide the urgency bar on narrow terminals. */
  compact: boolean;
  /** How many characters the title column gets. */
  titleWidth: number;
}

// Widths of the fixed columns (dot, kind, day, time, countdown) plus the gaps between them.
export const FIXED_COLUMNS = 1 + 3 + 2 + 8 + 13 + 10 + 11;
export const BAR_COLUMN = BAR_WIDTH + 2;

// We shorten titles ourselves, because Ink can't shorten text that's wrapped in a link.
const fit = (s: string, max: number) => (s.length > max ? `${s.slice(0, Math.max(1, max - 1))}…` : s);

/** One course: a colored badge with its name, then one row per deadline. */
export function CourseGroup({ group, color, ...opts }: { group: Group; color: string } & RowOptions) {
  return (
    <Box flexDirection="column" marginTop={1}>
      <Box>
        <Text backgroundColor={color} color={palette.base} bold>
          {` ${group.course} `}
        </Text>
        {group.courseName && <Text color={palette.dim}>  {group.courseName}</Text>}
      </Box>
      {group.items.map((d, i) => (
        <Row key={`${d.title}-${d.due.getTime()}-${i}`} deadline={d} {...opts} />
      ))}
    </Box>
  );
}

/** One deadline: dot, title, kind, day, time, urgency bar, countdown. */
function Row({ deadline: d, now, days, links, compact, titleWidth }: { deadline: Deadline } & RowOptions) {
  const u = urgency(d.due, now);
  const color = urgencyColor[u];
  const later = u === "later";
  const { day, time } = dueParts(d.due);
  const filled = barCells(d.due, now, days, BAR_WIDTH);

  const title = (
    <Text color={later ? undefined : color} dimColor={later}>
      {fit(d.title, titleWidth)}
    </Text>
  );

  return (
    <Box paddingLeft={1}>
      <Box width={3} flexShrink={0}>
        <Text color={color}>{u === "urgent" ? "◆" : "●"}</Text>
      </Box>
      <Box flexGrow={1} flexShrink={1} minWidth={12} marginRight={2}>
        {links && d.url ? (
          <Link url={d.url} fallback={false}>
            {title}
          </Link>
        ) : (
          title
        )}
      </Box>
      <Box width={8} flexShrink={0}>
        <Text color={palette.dim} italic={d.kind !== "due"}>
          {kindLabel[d.kind]}
        </Text>
      </Box>
      <Box width={13} flexShrink={0}>
        <Text dimColor={later}>{day}</Text>
      </Box>
      <Box width={10} flexShrink={0}>
        <Text dimColor={later}>{time}</Text>
      </Box>
      {!compact && (
        <Box width={BAR_COLUMN} flexShrink={0}>
          <Text color={color}>{"━".repeat(filled)}</Text>
          <Text color={palette.track}>{"━".repeat(BAR_WIDTH - filled)}</Text>
        </Box>
      )}
      <Box width={11} flexShrink={0} justifyContent="flex-end">
        <Text color={color} bold={u === "urgent"} dimColor={later}>
          {timeLeft(d.due, now)}
        </Text>
      </Box>
    </Box>
  );
}
