import { defineConfig } from "tsup";

// Turns the TypeScript in src/ into one plain JavaScript file, dist/cli.js, that Node can run
// without tsx. That's the file npm installs as the `duely` command.
export default defineConfig({
  entry: { cli: "src/cli/index.ts" },
  format: ["esm"],
  target: "node22",
  platform: "node",
  clean: true,
});
