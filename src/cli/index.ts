import { parseArgs } from "node:util";
import pc from "picocolors";
import { parseFeed } from "../core/parse.js";
import { upcoming } from "../core/filter.js";
import { fetchWithCache } from "./cache.js";
import { configPath, deleteConfig, getFeedUrl } from "./config.js";
import { demoFeed } from "./demo.js";
import { redact } from "../core/redact.js";
import { renderTable } from "./render.js";
import { runSetup } from "./setup.js";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    days: { type: "string" },
    course: { type: "string" },
    demo: { type: "boolean" },
    refresh: { type: "boolean" },
  },
});

const command = positionals[0];

if (command === "setup") {
  await runSetup();
  process.exit(0);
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

const days = values.days ? Number(values.days) : 14;

let icsText: string;
if (values.demo) {
  icsText = demoFeed();
} else {
  const { url } = await getFeedUrl();
  if (!url) {
    console.error(pc.yellow("No feed set up yet. Run `duely setup`, or try `duely --demo`."));
    process.exit(1);
  }
  const cached = await fetchWithCache(url, values.refresh === true);
  if (cached.staleSince) {
    console.error(pc.yellow(`Couldn't refresh the feed. Showing a saved copy.`));
  }
  icsText = cached.text;
}

const now = new Date();
const { deadlines } = parseFeed(icsText);
const list = upcoming(deadlines, { now, days, course: values.course });

console.log(renderTable(list, now, days));
