# duely

[![CI](https://github.com/KVS-ALT/Duely/actions/workflows/ci.yml/badge.svg)](https://github.com/KVS-ALT/Duely/actions/workflows/ci.yml)

See what's due. Your Brightspace deadlines, color-coded by urgency, right in your terminal.

![duely demo](assets/demo.gif)

- **Grouped by course**, most urgent first, with each course's full name
- **Urgency at a glance**: red within 24 hours, yellow within 3 days, the rest dimmed, plus a bar that fills as a deadline gets closer
- **No noise**: "Available" markers, duplicate "Availability Ends" entries and calendar filler like "WEEK 6" are filtered out
- **Script-friendly**: `--json`, a one-line `--next`, and plain text when piped
- **Private**: your feed link is stored only on your machine and hidden in every message Duely prints

## Try it

```bash
npx duely-cli --demo
```

## Use it with your courses

```bash
npm install -g duely-cli
duely setup
duely
```

`duely setup` asks for your calendar link once. To find it in Brightspace (MyLS at Laurier):
**Calendar → Subscribe** (bottom of the page) **→ All Courses → copy the link.**

## Commands

```
duely                    deadlines in the next 14 days
duely --days 30          look further ahead
duely --course CP264     one course (matches the start: --course CP)
duely --next             just the next deadline, on one line
duely --json             machine-readable output
duely --overdue          include items already past due
duely --refresh          skip the 10-minute cache
duely --plain            simple table instead of the full UI
duely setup | config | reset
```

## Privacy

Your feed link contains a private token, so Duely treats it like a password:

- It's saved only on your computer (`~/.config/duely/config.json`), readable only by you.
- It's hidden in every error and status message, and tests check that it never leaks.
- Set the `DUELY_FEED_URL` environment variable instead if you'd rather not save it at all.
- Cached copies of your feed are named by a scrambled hash of the link, never the link itself.

## How it's built

TypeScript on Node.js, with [Ink](https://github.com/vadimdemedes/ink) (React for the terminal) for the UI.

```
src/
  core/        downloads and reads the feed, applies the Brightspace rules, filters and sorts.
               No terminal output, so it could power another app later.
    adapters/  brightspace.ts: which events count as deadlines, and which course they belong to
  cli/         the `duely` command: arguments, setup, config, cache, plain-text output
    ui/        the Ink interface: header, course groups, urgency bars
test/          vitest tests for every part of core and the UI
```

## Development

```bash
npm install
npm run dev -- --demo   # run from source
npm test                # run the tests
npm run build           # build dist/cli.js
npm link                # put your local build on your PATH as `duely`
```

## License

MIT
