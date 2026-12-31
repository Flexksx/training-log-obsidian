# AGENTS.md

## Commands

Enter the dev environment with `nix develop`, then run `pnpm install`.
Use `just` from the repo root as the entry point for every task.

- `just --list` lists the recipes.
- `just format` formats every package, the Markdown files and the Nix files.
- `just lint` lints every package, checks the import boundaries, Markdown and Nix.
- `just test` runs the tests of every package.
  `just test training-log` runs one package.
- `just build` builds every package.
  `just build training-log` builds one package into `training-log/dist`.
- `just start training-log` rebuilds the plugin on every change.
- `just publish` builds the plugin into the vault in `OBSIDIAN_VAULT`.
  Set the variable first, then reload the plugin in Obsidian.
