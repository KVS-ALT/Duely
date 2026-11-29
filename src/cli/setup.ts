import { createInterface } from "node:readline/promises";
import pc from "picocolors";
import { fetchFeed, isUrl, normalizeFeedUrl } from "../core/fetchFeed.js";
import { parseFeed } from "../core/parse.js";
import { redact } from "../core/redact.js";
import { renderToString } from "ink";
import { createElement } from "react";
import { configPath, writeConfig } from "./config.js";
import { Logo } from "./ui/Logo.js";

const HOW_TO = `
${pc.bold("Duely needs your Brightspace calendar link.")} It's a private, personal link.

  MyLS → Calendar → Subscribe (bottom of the page) → All Courses → copy the link

${pc.dim(`It's saved only on this machine, readable only by you, in ${configPath()}`)}
`;

/** Interactive first-run setup: asks for the link, checks it works, and saves it. */
export async function runSetup(): Promise<string | undefined> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    // First run is the first impression: show the logo, but only in a real terminal.
    if (process.stdout.isTTY) console.log(`\n${renderToString(createElement(Logo))}`);
    console.log(HOW_TO);
    for (let attempt = 0; attempt < 3; attempt++) {
      const answer = (await rl.question("Feed URL: ")).trim();
      if (!answer) return undefined;
      if (!isUrl(answer)) {
        console.log(pc.red("That doesn't look like a link. It should start with https:// or webcal://\n"));
        continue;
      }

      const url = normalizeFeedUrl(answer);
      process.stdout.write(pc.dim(`Checking ${redact(url)} ... `));
      try {
        const { deadlines } = parseFeed(await fetchFeed(url));
        console.log(pc.green("ok"));
        await writeConfig({ feedUrl: url });
        console.log(pc.green(`✔ Found ${deadlines.length} deadlines. Saved.`));
        return url;
      } catch (err) {
        console.log(pc.red("failed"));
        console.log(pc.red((err as Error).message + "\n"));
      }
    }
    return undefined;
  } finally {
    rl.close();
  }
}
