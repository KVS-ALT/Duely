import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fetchFeed, FeedError } from "../core/fetchFeed.js";
import { configDir } from "./config.js";

const FRESH_MS = 10 * 60 * 1000; // 10 minutes

export interface CachedFeed {
  text: string;
  /** Set only when the network failed and we fell back to an older saved copy */
  staleSince?: Date;
}

/** Name the cached file after a hash of the URL, so the link itself is never written into a filename */
function cacheFile(url: string): string {
  const hash = createHash("sha256").update(url).digest("hex").slice(0, 16);
  return join(configDir(), `cache-${hash}.ics`);
}

/**
 * Downloads a feed, reusing a copy younger than 10 minutes
 * If the network fails, falls back to any older saved copy instead of showing an error
 */
export async function fetchWithCache(url: string, refresh = false): Promise<CachedFeed> {
  const file = cacheFile(url);
  const age = await stat(file).then(
    (s) => Date.now() - s.mtimeMs,
    () => Infinity, // no cached file yet
  );

  if (!refresh && age < FRESH_MS) {
    return { text: await readFile(file, "utf8") };
  }

  try {
    const text = await fetchFeed(url);
    await mkdir(configDir(), { recursive: true, mode: 0o700 });
    await writeFile(file, text, { mode: 0o600 });
    return { text };
  } catch (err) {
    if (err instanceof FeedError && age !== Infinity) {
      return { text: await readFile(file, "utf8"), staleSince: new Date(Date.now() - age) };
    }
    throw err;
  }
}
