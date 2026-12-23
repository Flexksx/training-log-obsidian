# AGENTS.md

## Project map

An Obsidian plugin for physical activity. The vault notes are the source of
truth. The plugin reads them and writes sets back into them.

One package at `training-log` holds the plugin, its domain modules and the
design system. Directories separate them, with `src` for code and `tests` for
tests.

- `training-log/src/app`: the Obsidian plugin. The `workout-logger` code block
  goes inside a workout note and logs sets. A ribbon icon opens the dashboard
  in its own tab. It shows consistency, time and calories, and recent sessions.
  The settings tab sets the activity folder, the only place
  the plugin reads. The app wires the workout logger and holds the dashboard,
  settings, and activity-note operations.
- `training-log/src/workout/core`: gym sessions. `domain` holds the workout
  model and built-in exercise catalog. `application` holds use cases and ports.
- `training-log/src/workout/ui`: the Svelte logger, form drafts, and exercise
  selection. It takes data and callbacks without importing Obsidian.
- `training-log/src/workout/obsidian`: workout-note reads, writes, change
  listeners, Markdown parsing, and Obsidian exercise search.
- `training-log/src/obsidian`: shared vault-note helpers for activity and workout.
- `training-log/src/domains/activity`: attendance across activities (gym, capoeira). Activity
  notes become active days, week streaks, and weekly time and calories.
  Schedule notes name the weekdays an activity is planned on, and the plan
  turns those weekdays into the dates of a week.
- `training-log/src/design-system`: Svelte components for the plugin's views.

## Boundaries

- The `domains/activity`, `workout/core` and `design-system` directories do
  not import each other. The app composes them.
- The workout domain can use shared domain values. Use cases can use the
  workout domain and their own ports. The workout UI calls use cases and does
  not import outbound adapters. Workout Obsidian adapters can use ports but
  cannot import use cases, UI, or plugin wiring. The workout domain, application,
  and shared domain cannot import third-party packages.
- Domain values are classes with a private constructor and a factory that
  returns `undefined` for bad input or throws when the invariant is already
  known: `Duration`, `Kilocalories`, `Weekday`, `Visit`, `Schedule` in
  `training-log/src/domains/activity`, and `ExerciseKey` in
  `training-log/src/workout/core/domain`. A method
  returns a new object. Free functions stay pure and run over them.
- The package ships TypeScript source with no build step. Imports use relative
  paths and keep the `.ts` extension, so `node --test` runs the tests with type
  stripping.
- One plugin serves desktop and mobile, because Obsidian loads the same
  `main.js` on both. Branch on `Platform.isMobile` where a view differs.
- Node and pnpm come from `nix/node.nix`, shared by every TypeScript unit.

## Formatting and linting

- Biome formats and lints every TypeScript, JavaScript, JSON, CSS and Svelte
  file. The root `biome.json` is its only config.
- ESLint runs only the `eslint-plugin-svelte` rules, on `.svelte` and
  `.svelte.ts` files. It holds no style rules, so it never fights Biome.
- `svelte-check` type-checks the plugin and `tsc` type-checks the TypeScript
  modules.
- dependency-cruiser enforces the import boundaries between the app, domain
  modules, design system and layers. The rules and their reasons are in
  `.dependency-cruiser.cjs`. `just lint` runs them.
- Dev tool versions shared by several units live in the pnpm `catalog` in
  `pnpm-workspace.yaml`. Biome is pinned exactly, because its output changes
  between versions.
- pnpm rejects packages younger than its minimum release age. Pick an older
  version instead of adding an exception.

## Entry points

Enter the toolchain with `nix develop`, then run `pnpm install`.
Package scripts in `package.json` define the TypeScript tasks. Run `just`
from the repo root for workspace tasks or from a package for its local tasks.
The root recipes use pnpm workspace commands and run repo-wide checks.

- `just format`
- `just lint`
- `just build all`
- `just test all`
- `just test training-log` runs the package tests.
- `just start training-log` rebuilds on every change.
- `just publish` builds the plugin into your vault.

The plugin build writes `main.js`, `manifest.json` and `styles.css` to
`training-log/dist`. `just publish` writes them to
`$OBSIDIAN_VAULT/.obsidian/plugins/<id>` instead, with the id from the root
`manifest.json`, and fails if `OBSIDIAN_VAULT` is unset or empty. It rebuilds
on every run, even after Obsidian replaces the files with a release:

```bash
export OBSIDIAN_VAULT="$HOME/Obsidian/obsidian-vault"
just publish
```

Then reload the plugin in Obsidian.

Changes to the package or the manifest on `main` trigger a
release. `.github/workflows/release.yml` increments the patch version in the
root `manifest.json` when its current version already has a release. It lints,
tests and builds the plugin, commits the version and publishes a GitHub release
with the three files. The Obsidian community directory installs from that
release. Set a higher version in the manifest to release a minor or major change.
