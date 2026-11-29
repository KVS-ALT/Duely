import { Box, Text, useApp, useStdout } from "ink";
import Spinner from "ink-spinner";
import { useEffect, useState } from "react";
import { groupByCourse, upcoming } from "../../core/filter.js";
import { timeLeft } from "../../core/time.js";
import type { Deadline } from "../../core/types.js";
import { BAR_COLUMN, CourseGroup, FIXED_COLUMNS } from "./CourseGroup.js";
import { Header } from "./Header.js";
import { palette } from "./theme.js";

export interface LoadResult {
  deadlines: Deadline[];
  /** Set when the network failed and we're showing an older saved copy. */
  staleSince?: Date;
}

export interface AppProps {
  /** Fetches and parses the feed. Runs once, while the spinner shows. */
  load: () => Promise<LoadResult>;
  loadingLabel: string;
  days: number;
  course?: string;
  includeOverdue?: boolean;
  links: boolean;
}

// The three screens the app can be on.
type State =
  | { status: "loading" }
  | { status: "ready"; result: LoadResult }
  | { status: "error"; message: string };

const TIPS = [
  "duely --next prints one line, perfect for your shell prompt",
  "duely --course CP shows just the courses starting with CP",
  "duely --json pipes your deadlines into other tools",
  "duely --days 30 looks further ahead",
];

export function App(props: AppProps) {
  const { exit } = useApp();
  const { stdout } = useStdout();
  const [state, setState] = useState<State>({ status: "loading" });
  const [now] = useState(() => new Date());

  // Start loading as soon as the app appears on screen.
  useEffect(() => {
    props.load().then(
      (result) => setState({ status: "ready", result }),
      (err: Error) => setState({ status: "error", message: err.message }),
    );
  }, []);

  // Once there's something final to show (a table or an error), print it and quit.
  useEffect(() => {
    if (state.status === "loading") return;
    if (state.status === "error") process.exitCode = 1;
    exit();
  }, [state.status]);

  // columns is 0 or missing when the terminal size is unknown (some recording tools).
  const columns = (stdout as NodeJS.WriteStream).columns || 100;
  const width = Math.max(60, Math.min(columns - 2, 104));

  if (state.status === "loading") {
    return (
      <Box paddingX={1} marginY={1}>
        <Text color={palette.accent}>
          <Spinner type="dots" />
        </Text>
        <Text> {props.loadingLabel}</Text>
      </Box>
    );
  }

  if (state.status === "error") {
    return (
      <Box width={width} borderStyle="single" borderColor={palette.red} paddingX={2} flexDirection="column" marginY={1}>
        <Text color={palette.red} bold>
          ✗ Couldn't load your deadlines
        </Text>
        <Text>{state.message}</Text>
        <Text color={palette.fg3}>Run `duely setup` to change your feed link, or `duely --demo` to try a sample.</Text>
      </Box>
    );
  }

  return (
    <DeadlineView
      deadlines={state.result.deadlines}
      staleSince={state.result.staleSince}
      now={now}
      days={props.days}
      course={props.course}
      includeOverdue={props.includeOverdue}
      links={props.links}
      width={width}
    />
  );
}

export interface DeadlineViewProps {
  deadlines: Deadline[];
  staleSince?: Date;
  now: Date;
  days: number;
  course?: string;
  includeOverdue?: boolean;
  links: boolean;
  /** Total width in terminal columns. */
  width: number;
}

/**
 * The finished screen: header, course groups, tip. Everything it shows comes from its props
 * (no clock, no terminal size, no network), so it can be tested or captured exactly.
 */
export function DeadlineView({ deadlines, staleSince, now, days, course, includeOverdue, links, width }: DeadlineViewProps) {
  const compact = width < 84;
  const titleWidth = width - 2 - FIXED_COLUMNS - (compact ? 0 : BAR_COLUMN);
  const list = upcoming(deadlines, { now, days, course, includeOverdue });
  const groups = groupByCourse(list);
  const tip = TIPS[now.getDate() % TIPS.length];

  return (
    <Box width={width} flexDirection="column" marginY={1}>
      <Header deadlines={list} now={now} days={days} course={course} />

      {staleSince && (
        <Box paddingX={1} marginTop={1}>
          <Text color={palette.accent}>
            ⚠ Couldn't refresh the feed. Showing the copy from {timeLeft(staleSince, now)}.
          </Text>
        </Box>
      )}

      {list.length === 0 ? (
        <Box borderStyle="single" borderColor={palette.green} paddingX={2} marginTop={1} flexDirection="column">
          <Text color={palette.green} bold>
            ✓ All clear
          </Text>
          <Text color={palette.fg3}>
            Nothing due in the next {days} days{course ? ` for ${course.toUpperCase()}` : ""}. Enjoy it.
          </Text>
        </Box>
      ) : (
        <Box flexDirection="column" paddingX={1}>
          {groups.map((g, i) => (
            <CourseGroup
              key={g.course}
              group={g}
              width={width}
              now={now}
              days={days}
              links={links}
              compact={compact}
              titleWidth={titleWidth}
            />
          ))}
        </Box>
      )}

      <Box paddingX={1} marginTop={1}>
        <Text color={palette.fg3}>tip: {tip}</Text>
      </Box>
    </Box>
  );
}
