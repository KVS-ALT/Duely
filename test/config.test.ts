import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { deleteConfig, getFeedUrl, readConfig, writeConfig } from "../src/cli/config.js";

// Each test gets its own fake "home config folder" so tests never touch your real saved link.
let dir: string;

beforeEach(() => {
  dir = join(tmpdir(), `duely-test-${randomUUID()}`);
  process.env.XDG_CONFIG_HOME = dir;
  delete process.env.DUELY_FEED_URL;
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
  delete process.env.XDG_CONFIG_HOME;
});

describe("config", () => {
  it("returns {} when nothing has been saved yet", async () => {
    expect(await readConfig()).toEqual({});
  });

  it("saves and reads back the feed URL", async () => {
    await writeConfig({ feedUrl: "https://example.edu/feed.ics" });
    expect(await readConfig()).toEqual({ feedUrl: "https://example.edu/feed.ics" });
  });

  it("deleteConfig removes the saved link", async () => {
    await writeConfig({ feedUrl: "https://example.edu/feed.ics" });
    await deleteConfig();
    expect(await readConfig()).toEqual({});
  });

  it("getFeedUrl prefers DUELY_FEED_URL over the saved config", async () => {
    await writeConfig({ feedUrl: "https://example.edu/saved.ics" });
    process.env.DUELY_FEED_URL = "https://example.edu/env.ics";
    expect(await getFeedUrl()).toEqual({ url: "https://example.edu/env.ics", from: "env" });
  });
});
