# duely

[![CI](https://github.com/KVS-ALT/Duely/actions/workflows/ci.yml/badge.svg)](https://github.com/KVS-ALT/Duely/actions/workflows/ci.yml)
[![npm](https://img.shields.io/npm/v/cli-duely?color=7cc4ff&label=npm)](https://www.npmjs.com/package/cli-duely)
[![license](https://img.shields.io/badge/license-MIT-626873)](LICENSE)

**your Brightspace deadlines, right in your terminal.**

Brightspace makes you click through four menus to find out what's due tomorrow. duely just tells you, color-coded, sorted by how close each deadline is, in about a second.

![duely demo](https://raw.githubusercontent.com/KVS-ALT/Duely/main/assets/demo.gif)

## Try it in 5 seconds

```bash
npx cli-duely --demo
```

No account, no setup: that runs on a built-in sample feed so you can see what it does.

## Use it with your own courses

```bash
npm install -g cli-duely
duely setup
duely
```

`duely setup` asks for your personal calendar link once. To find it in Brightspace (MyLS at Laurier):

**Calendar → Subscribe** (bottom of the page) **→ All Courses → copy the link**

That's it. From then on, `duely` is all you type.

## What it does

- **Every deadline in one place**, grouped by course, most urgent first
- **Urgency at a glance**: orange within 24 hours, gold within 3 days, green after that, plus a bar that fills up as a deadline gets closer
- **Skips the noise** Brightspace puts in its calendar: "Available" dates, duplicate "Availability Ends" entries, and filler like "WEEK 6"
- **Finds the course** even when it's buried in a room name (`Waterloo Campus LH 3094 (EC-120-VA2 …)` → `EC120`)
- **Works offline**: keeps a copy for 10 minutes, and falls back to it if the network drops
- **Plays nice with scripts**: `--json` for your own tools, `--next` for a one-line status in your shell prompt

## Commands

```
duely                    deadlines in the next 14 days
duely --days 30          look further ahead
duely --course CP264     one course (--course CP matches all CP courses)
duely --next             just the next deadline, on one line
duely --json             machine-readable output
duely --overdue          include things already past due
duely --refresh          skip the 10-minute cache
duely --plain            simple table instead of the full UI
duely setup              save your calendar link
duely config             show where it's saved
duely reset              forget it
```

## How it works

Brightspace gives every student a private calendar feed: one big iCal (`.ics`) file with every date in every course. Most of it isn't a deadline. duely runs it through a small pipeline:

```
fetch  →  parse  →  Brightspace rules  →  dedupe  →  sort
```

1. **fetch**: downloads your feed (or reuses a fresh cached copy)
2. **parse**: reads the raw calendar events with `node-ical`
3. **Brightspace rules**: decides what each event really is (a due date, the moment a quiz closes, an exam, or noise), finds the course code and cleans up the title
4. **dedupe**: drops the "Availability Ends" twin when the same item already has a due date
5. **sort**: keeps the next 14 days, soonest first, grouped by course

On the sample feed in the tests, **11 raw events come in and 6 real deadlines come out.**

The engine (`src/core/`) never prints anything, so it could power a VS Code extension or a menu-bar app later. The terminal UI (`src/cli/ui/`) is built with [Ink](https://github.com/vadimdemedes/ink), which is React for the terminal.

## Privacy

Your calendar link contains a private token, so duely treats it like a password:

- It's saved only on your computer (`~/.config/duely/config.json`), readable only by you.
- It's hidden in every message duely prints, as `https://your-school/…`, and there are tests that check it never leaks.
- Cached copies are named by a scrambled hash of the link, never the link itself.
- Prefer not to save it at all? Set the `DUELY_FEED_URL` environment variable instead.

## Built with

TypeScript · Node.js · React + Ink · node-ical · vitest · GitHub Actions

86 automated tests run on Linux and Windows on every change.

## Development

```bash
git clone https://github.com/KVS-ALT/Duely.git
cd Duely
npm install
npm run dev -- --demo   # run from source
npm test                # run the tests
npm run build           # build dist/cli.js
npm link                # use your local build as `duely`
```

```
src/
  core/        the engine: fetch, parse, Brightspace rules, dedupe, filter and sort. No terminal output.
    adapters/  brightspace.ts: which events count as deadlines, and which course they belong to
  cli/         the `duely` command: arguments, setup, config, cache, plain-text output
    ui/        the Ink interface: header, course groups, urgency bars, logo
test/          vitest tests for the engine, the CLI and the UI
video/         the launch video, made in code with Remotion
```

## License

MIT, made by [Keith Singh](https://github.com/KVS-ALT). Now go check what's due!
