# AGENTS.md

## Project map

An Obsidian plugin for physical activity. The vault notes are the source of
truth. The plugin reads them and writes sets back into them.

- `apps/training-log`: the Obsidian plugin. The `workout-logger` code block
  goes inside a workout note and logs sets. A ribbon icon opens the dashboard
  in its own tab. It shows consistency, time and calories, sets per muscle and
  exercise progress. The settings tab sets the activity folder, the only place
  the plugin reads. The app holds the Svelte views and every vault read and
  write (`src/notes.ts`).
- `libs/workout`: gym sessions. Set parsing and formatting, note text edits,
  the exercise catalog, fuzzy search and progress stats.
- `libs/activity`: attendance across activities (gym, capoeira). Activity
  notes become active days, week streaks, and weekly time and calories.
  Schedule notes name the weekdays an activity is planned on, and the plan
  turns those weekdays into the dates of a week.

## Boundaries

- Libs do not import each other. The app composes them.
- Domain values are classes with a private constructor and a factory that
  returns `undefined` for bad input or throws when the invariant is already
  known: `Duration`, `Kilocalories`, `Weekday`, `Visit`, `Schedule` in
  `libs/activity`, and `Session` and `Exercise` in `libs/workout`. A method
  returns a new object. Free functions stay pure and run over them.
- Libs ship TypeScript source with no build step. The app imports a module by
  its subpath, for example `workout/session`. Imports inside a lib keep the
  `.ts` extension, so `node --test` runs the tests with type stripping.
- One plugin serves desktop and mobile, because Obsidian loads the same
  `main.js` on both. Branch on `Platform.isMobile` where a view differs.
- Node and pnpm come from `nix/node.nix`, shared by every TypeScript unit.

## Formatting and linting

- Biome formats and lints every TypeScript, JavaScript, JSON, CSS and Svelte
  file. The root `biome.json` is its only config.
- ESLint runs only the `eslint-plugin-svelte` rules, on `.svelte` and
  `.svelte.ts` files. It holds no style rules, so it never fights Biome.
- `svelte-check` type-checks the plugin. `tsc` type-checks each lib.
- dependency-cruiser enforces the import boundaries between apps, libs and
  layers. The rules and their reasons are in `.dependency-cruiser.cjs`. `just lint`
  runs them.
- Dev tool versions shared by several units live in the pnpm `catalog` in
  `pnpm-workspace.yaml`. Biome is pinned exactly, because its output changes
  between versions.
- pnpm rejects packages younger than its minimum release age. Pick an older
  version instead of adding an exception.

## Entry points

Every developer action uses `just`. `just` sends the work to `moon`.

- `just format`
- `just lint`
- `just build all`
- `just test all`
- `just start training-log` rebuilds on every change.
- `just publish` builds the plugin into your vault.

The plugin build writes `main.js`, `manifest.json` and `styles.css` to
`apps/training-log/dist`. `just publish` writes them to
`$OBSIDIAN_VAULT/.obsidian/plugins/<id>` instead, with the id from the root
`manifest.json`, and fails if `OBSIDIAN_VAULT` is unset. It skips the build
cache, so it rewrites the files even after Obsidian replaced them with a
release:

```bash
export OBSIDIAN_VAULT="$HOME/Obsidian/obsidian-vault"
just publish
```

Then reload the plugin in Obsidian.

Changes to the plugin, its libraries, or the manifest on `main` trigger a
release. `.github/workflows/release.yml` increments the patch version in the
root `manifest.json` when its current version already has a release. It lints,
tests and builds the plugin, commits the version and publishes a GitHub release
with the three files. The Obsidian community directory installs from that
release. Set a higher version in the manifest to release a minor or major change.

The wiring of `just`, `moon` and `nix` follows the project-bootstrap template.
