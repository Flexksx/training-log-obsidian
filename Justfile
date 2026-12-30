[private]
default:
    just --list

# Format packages, Markdown and Nix
format:
    pnpm --recursive run format
    rumdl check --fix .
    alejandra .

# Lint packages and check repo-wide rules
lint: lint-arrows
    pnpm --recursive run lint
    just lint-imports
    rumdl check .
    alejandra --check .

[private]
lint-imports:
    pnpm exec depcruise training-log --config .dependency-cruiser.cjs

[private]
lint-arrows:
    #!/usr/bin/env bash
    if grep -rnE '^[[:space:]]*(export[[:space:]]+)?(default[[:space:]]+)?(async[[:space:]]+)?function[[:space:]]' \
        --include='*.ts' --include='*.tsx' --exclude-dir=node_modules --exclude-dir=dist training-log; then
        echo 'Use an arrow function instead of a function declaration.' >&2
        exit 1
    else
        test "$?" -eq 1
    fi

# Build all packages with a build script, or one named package
build package="all":
    {{ if package == "all" { "pnpm run build" } else { "pnpm --filter " + quote(package) + " --fail-if-no-match run build" } }}

# Test all packages with a test script, or one named package
test package="all":
    pnpm {{ if package == "all" { "--recursive" } else { "--filter " + quote(package) + " --fail-if-no-match" } }} run test

# Rebuild the plugin on changes
start package="training-log":
    pnpm --filter {{ quote(package) }} --fail-if-no-match run dev

# Build the plugin into the vault in OBSIDIAN_VAULT
publish:
    #!/usr/bin/env bash
    set -euo pipefail
    vault="${OBSIDIAN_VAULT:?Set OBSIDIAN_VAULT to your vault path}"
    plugin_directory="$(node -p 'require("node:path").resolve(process.argv[1], ".obsidian", "plugins", require("./manifest.json").id)' "$vault")"
    OBSIDIAN_PLUGIN_DIR="$plugin_directory" pnpm --filter training-log --fail-if-no-match run build
