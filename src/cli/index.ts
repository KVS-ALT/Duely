#!/usr/bin/env node
import { parseArgs } from "node:util";
import { render, renderToString } from "ink";
import pc from "picocolors";
import { createElement } from "react";
import { upcoming } from "../core/filter.js";
import { parseFeed } from "../core/parse.js";
import { redact } from "../core/redact.js";
import { fetchWithCache } from "./cache.js";
import { configPath, deleteConfig, getFeedUrl } from "./config.js";
import { demoFeed } from "./demo.js";
import { renderJson, renderNext, renderTable } from "./render.js";
import { runSetup } from "./setup.js";
import { App, type LoadResult } from "./ui/App.js";
import { Logo } from "./ui/Logo.js";

const HELP = `
  Your Brightspace deadlines, right in your terminal.

  ${pc.bold("Usage")}
    duely                    deadlines in the next 14 days
    duely --days 30          look further ahead
    duely --course CP264     one course (--course CP matches all CP)
    duely --next             just the next deadline, on one line
    duely --json             machine-readable output
    duely --demo             try it with a sample feed

  ${pc.bold("Commands")}
    duely setup              save your calendar feed link
    duely config             show where the config lives
    duely reset              forget the saved feed link

  ${pc.bold("Options")}
    --overdue                include items already past due
    --refresh                skip the 10-minute cache
    --plain                  simple table instead of the full UI
    -h, --help               show this help
`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    days: { type: "string" },
    course: { type: "string" },
    demo: { type: "boolean" },
    refresh: { type: "boolean" },
    overdue: { type: "boolean" },
    json: { type: "boolean" },
    next: { type: "boolean" },
    plain: { type: "boolean" },
    help: { type: "boolean", short: "h" },
  },
});

// The big logo only appears in a real terminal; piped help stays plain text.
const logo = () => (process.stdout.isTTY ? `\n${renderToString(createElement(Logo))}\n` : "");

if (values.help) {
  console.log(logo() + HELP);
  process.exit(0);
}

const command = positionals[0];

if (command === "setup") {
  const saved = await runSetup();
  process.exit(saved ? 0 : 1);
}

if (command === "config") {
  const { url, from } = await getFeedUrl();
  console.log(`config: ${configPath()}`);
  console.log(`feed:   ${url ? `${redact(url)} (from ${from})` : "not set"}`);
  process.exit(0);
}

if (command === "reset") {
  await deleteConfig();
  console.log("Saved feed link removed.");
  process.exit(0);
}

if (command) {
  console.error(pc.red(`Unknown command "${command}". Run \`duely --help\`.`));
  process.exit(1);
}

const days = values.days ? Number(values.days) : 14;
if (!Number.isFinite(days) || days <= 0) {
  console.error(pc.red("--days must be a positive number."));
  process.exit(1);
}

// How to get the deadlines: the demo feed, or your real feed (running setup first if there isn't one yet).
let load: () => Promise<LoadResult>;
let loadingLabel: string;

if (values.demo) {
  load = async () => ({ deadlines: parseFeed(demoFeed()).deadlines });
  loadingLabel = "Loading the demo feed…";
} else {
  let url = (await getFeedUrl()).url;
  if (!url) {
    if (!process.stdin.isTTY || values.json || values.next) {
      console.error(pc.yellow("No feed set up yet. Run `duely setup`, or try `duely --demo`."));
      process.exit(1);
    }
    url = await runSetup();
    if (!url) process.exit(1);
  }
  const feedUrl = url;
  load = async () => {
    const cached = await fetchWithCache(feedUrl, values.refresh === true);
    return { deadlines: parseFeed(cached.text).deadlines, staleSince: cached.staleSince };
  };
  loadingLabel = `Fetching your calendar from ${redact(feedUrl).replace(/\/…$/, "")}…`;
}

// The full UI needs a real terminal. Pipes, scripts, --json, --next and --plain get plain text instead.
const fancy = process.stdout.isTTY === true && !values.json && !values.next && !values.plain;

if (fancy) {
  const app = render(
    createElement(App, {
      load,
      loadingLabel,
      days,
      course: values.course,
      includeOverdue: values.overdue,
      links: process.env.DUELY_LINKS !== "0",
    }),
  );
  await app.waitUntilExit();
} else {
  const result = await load();
  if (result.staleSince && !values.json) {
    console.error(pc.yellow("Couldn't refresh the feed. Showing a saved copy."));
  }
  const now = new Date();
  const list = upcoming(result.deadlines, { now, days, course: values.course, includeOverdue: values.overdue });

  if (values.json) console.log(renderJson(list, now));
  else if (values.next) console.log(renderNext(list, now, days));
  else console.log(renderTable(list, now, days));
}
