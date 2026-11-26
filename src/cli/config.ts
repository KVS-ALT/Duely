import { chmod, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

export interface Config {
  feedUrl?: string;
}

/** Where the config file lives: ~/.config/duely on Linux/macOS, %APPDATA%\duely on Windows. */
export function configDir(): string {
  if (process.env.XDG_CONFIG_HOME) return join(process.env.XDG_CONFIG_HOME, "duely");
  if (process.platform === "win32" && process.env.APPDATA) return join(process.env.APPDATA, "duely");
  return join(homedir(), ".config", "duely");
}

export function configPath(): string {
  return join(configDir(), "config.json");
}

/** Reads the saved config. Returns {} if the file doesn't exist or is broken, instead of throwing. */
export async function readConfig(): Promise<Config> {
  try {
    return JSON.parse(await readFile(configPath(), "utf8")) as Config;
  } catch {
    return {};
  }
}

/**
 * Saves the config. The feed link is a secret, so the file is created readable only
 * by the current user (mode 0600): no group or "everyone" access.
 */
export async function writeConfig(config: Config): Promise<void> {
  await mkdir(configDir(), { recursive: true, mode: 0o700 });
  await writeFile(configPath(), JSON.stringify(config, null, 2), { mode: 0o600 });
  await chmod(configPath(), 0o600); // mode above only applies the first time the file is created
}

export async function deleteConfig(): Promise<void> {
  await rm(configPath(), { force: true });
}

/** DUELY_FEED_URL wins over the saved config, so a link never has to touch disk if you don't want it to. */
export async function getFeedUrl(): Promise<{ url?: string; from?: "env" | "config" }> {
  if (process.env.DUELY_FEED_URL) return { url: process.env.DUELY_FEED_URL, from: "env" };
  const { feedUrl } = await readConfig();
  return feedUrl ? { url: feedUrl, from: "config" } : {};
}
