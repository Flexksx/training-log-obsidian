const base = require("./config/dependency-cruiser.base.cjs");

const SOURCE = "^training-log/src/";
const WORKOUT_CORE = `${SOURCE}workout/core/`;
const WORKOUT_DOMAIN = `${WORKOUT_CORE}domain/`;
const WORKOUT_APPLICATION = `${WORKOUT_CORE}application/`;
const WORKOUT_UI = `${SOURCE}workout/ui/`;
const WORKOUT_OBSIDIAN = `${SOURCE}workout/obsidian/`;
const WORKOUT_SET_DESCRIPTION = `${SOURCE}workout/set-description\\.ts$`;
const SCHEDULE_CORE = `${SOURCE}scheduled-activity/core/`;
const SCHEDULE_DOMAIN = `${SCHEDULE_CORE}domain/`;
const SCHEDULE_APPLICATION = `${SCHEDULE_CORE}application/`;
const SCHEDULE_OBSIDIAN = `${SOURCE}scheduled-activity/obsidian/`;
const SCHEDULE_UI = `${SOURCE}scheduled-activity/ui/`;
const DASHBOARD = `${SOURCE}dashboard/`;
const DASHBOARD_CORE = `${DASHBOARD}core/`;
const DASHBOARD_DOMAIN = `${DASHBOARD_CORE}domain/`;
const DASHBOARD_APPLICATION = `${DASHBOARD_CORE}application/`;
const DASHBOARD_OBSIDIAN = `${DASHBOARD}obsidian/`;
const DASHBOARD_UI = `${DASHBOARD}ui/`;
const DASHBOARD_WIRING = `${DASHBOARD}register\\.ts$`;
const SHARED_DOMAIN = `${SOURCE}domains/shared/`;
const SHARED_OBSIDIAN = `${SOURCE}obsidian/`;
const DESIGN_SYSTEM = `${SOURCE}design-system/`;
const LIBRARIES = `${SOURCE}(scheduled-activity/core|workout/core|design-system)/`;
const CORE = `${SOURCE}(domains|dashboard/core|scheduled-activity/core|workout/core)/`;
const APP_SOURCE = `${SOURCE}app/`;
const PLUGIN_ENTRY = `${APP_SOURCE}main\\.ts$`;
const VAULT_ADAPTERS = `${APP_SOURCE}main\\.ts$`;
const OBSIDIAN = "(^|node_modules/)obsidian(/|$)";
const SVELTE = "node_modules/svelte/";
const CONFIG_FILES = "\\.config\\.(js|mjs|cjs)$";
const COMPONENTS = "\\.svelte$";
const VIEW_MOUNTS = `${APP_SOURCE}main\\.ts$`;

const baseRules = base.forbidden.map(rule => {
  if (rule.name === "no-dev-deps-in-production") {
    return {
      ...rule,
      from: { ...rule.from, pathNot: [...rule.from.pathNot, CONFIG_FILES] },
      to: { ...rule.to, pathNot: OBSIDIAN, dependencyTypesNot: ["npm-peer"] },
    };
  }
  if (rule.name === "no-orphans") {
    return {
      ...rule,
      from: {
        ...rule.from,
        pathNot: [...rule.from.pathNot, PLUGIN_ENTRY, CONFIG_FILES],
      },
    };
  }
  return rule;
});

module.exports = {
  ...base,
  forbidden: [
    ...baseRules,
    {
      name: "scheduled-activity-ui-uses-core-and-presentation",
      severity: "error",
      from: { path: SCHEDULE_UI },
      to: {
        path: SOURCE,
        pathNot: [SCHEDULE_UI, `${SCHEDULE_CORE}index\\.ts$`, DESIGN_SYSTEM],
      },
    },
    {
      name: "scheduled-activity-ui-does-not-import-obsidian",
      severity: "error",
      from: { path: SCHEDULE_UI },
      to: { path: OBSIDIAN },
    },
    {
      name: "imports-resolve",
      comment: "A package an import needs must be in the package.json.",
      severity: "error",
      from: {},
      to: { couldNotResolve: true, pathNot: OBSIDIAN },
    },
    {
      name: "libs-do-not-import-each-other",
      comment:
        "The app and the dashboard compose the feature cores and the design system. A core or the design system never depends on a sibling module.",
      severity: "error",
      from: { path: LIBRARIES },
      to: { path: LIBRARIES, pathNot: "^training-log/src/$1/" },
    },
    {
      name: "libs-do-not-import-apps",
      severity: "error",
      from: { path: LIBRARIES },
      to: { path: APP_SOURCE },
    },
    {
      name: "workout-domain-depends-only-on-domain",
      severity: "error",
      from: { path: WORKOUT_DOMAIN },
      to: { pathNot: [WORKOUT_DOMAIN, SHARED_DOMAIN], dependencyTypesNot: ["core"] },
    },
    {
      name: "workout-application-depends-only-on-application-and-domain",
      severity: "error",
      from: { path: WORKOUT_APPLICATION },
      to: {
        pathNot: [WORKOUT_APPLICATION, WORKOUT_DOMAIN, SHARED_DOMAIN],
        dependencyTypesNot: ["core"],
      },
    },
    {
      name: "scheduled-activity-domain-depends-only-on-domain",
      severity: "error",
      from: { path: SCHEDULE_DOMAIN },
      to: { pathNot: [SCHEDULE_DOMAIN, SHARED_DOMAIN], dependencyTypesNot: ["core"] },
    },
    {
      name: "scheduled-activity-application-depends-only-on-application-and-domain",
      severity: "error",
      from: { path: SCHEDULE_APPLICATION },
      to: {
        pathNot: [SCHEDULE_APPLICATION, SCHEDULE_DOMAIN, SHARED_DOMAIN],
        dependencyTypesNot: ["core"],
      },
    },
    {
      name: "scheduled-activity-obsidian-uses-ports-not-use-cases-or-wiring",
      severity: "error",
      from: { path: SCHEDULE_OBSIDIAN },
      to: {
        path: SOURCE,
        pathNot: [
          SCHEDULE_OBSIDIAN,
          `${SCHEDULE_APPLICATION}ports\\.ts$`,
          SCHEDULE_DOMAIN,
          SHARED_DOMAIN,
          SHARED_OBSIDIAN,
        ],
      },
    },
    {
      name: "app-uses-scheduled-activity-entry-points",
      severity: "error",
      from: { path: APP_SOURCE },
      to: {
        path: [SCHEDULE_CORE, SCHEDULE_OBSIDIAN, SCHEDULE_UI],
        pathNot: [
          `${SCHEDULE_CORE}index\\.ts$`,
          `${SCHEDULE_OBSIDIAN}index\\.ts$`,
          `${SCHEDULE_UI}index\\.ts$`,
        ],
      },
    },
    {
      name: "shared-domain-does-not-depend-on-outer-layers",
      severity: "error",
      from: { path: SHARED_DOMAIN },
      to: { pathNot: SHARED_DOMAIN, dependencyTypesNot: ["core"] },
    },
    {
      name: "workout-ui-depends-only-on-workout-and-presentation",
      severity: "error",
      from: { path: WORKOUT_UI },
      to: {
        path: SOURCE,
        pathNot: [
          WORKOUT_UI,
          `${WORKOUT_CORE}index\\.ts$`,
          WORKOUT_SET_DESCRIPTION,
          SHARED_DOMAIN,
          DESIGN_SYSTEM,
        ],
      },
    },
    {
      name: "workout-ui-does-not-import-obsidian",
      severity: "error",
      from: { path: WORKOUT_UI },
      to: { path: OBSIDIAN },
    },
    {
      name: "workout-obsidian-uses-ports-not-use-cases-or-wiring",
      severity: "error",
      from: { path: WORKOUT_OBSIDIAN },
      to: {
        path: SOURCE,
        pathNot: [
          WORKOUT_OBSIDIAN,
          `${WORKOUT_APPLICATION}ports\\.ts$`,
          WORKOUT_DOMAIN,
          WORKOUT_SET_DESCRIPTION,
          SHARED_DOMAIN,
          SHARED_OBSIDIAN,
        ],
      },
    },
    {
      name: "shared-vault-code-does-not-import-feature-adapters-or-wiring",
      severity: "error",
      from: { path: SHARED_OBSIDIAN },
      to: { path: SOURCE, pathNot: [SHARED_OBSIDIAN, SHARED_DOMAIN] },
    },
    {
      name: "workout-set-description-depends-only-on-domain",
      severity: "error",
      from: { path: WORKOUT_SET_DESCRIPTION },
      to: { pathNot: [WORKOUT_DOMAIN, SHARED_DOMAIN] },
    },
    {
      name: "app-uses-workout-entry-points",
      severity: "error",
      from: { path: APP_SOURCE },
      to: {
        path: [WORKOUT_CORE, WORKOUT_UI, WORKOUT_OBSIDIAN],
        pathNot: [
          `${WORKOUT_CORE}index\\.ts$`,
          `${WORKOUT_UI}index\\.ts$`,
          `${WORKOUT_OBSIDIAN}index\\.ts$`,
        ],
      },
    },
    {
      name: "dashboard-domain-depends-only-on-domain",
      severity: "error",
      from: { path: DASHBOARD_DOMAIN },
      to: {
        pathNot: [
          DASHBOARD_DOMAIN,
          SHARED_DOMAIN,
          `${SCHEDULE_CORE}index\\.ts$`,
          `${WORKOUT_CORE}index\\.ts$`,
        ],
        dependencyTypesNot: ["core"],
      },
    },
    {
      name: "dashboard-application-depends-only-on-application-and-domain",
      severity: "error",
      from: { path: DASHBOARD_APPLICATION },
      to: {
        pathNot: [
          DASHBOARD_APPLICATION,
          DASHBOARD_DOMAIN,
          SHARED_DOMAIN,
          `${SCHEDULE_CORE}index\\.ts$`,
          `${WORKOUT_CORE}index\\.ts$`,
        ],
        dependencyTypesNot: ["core"],
      },
    },
    {
      name: "dashboard-ui-uses-core-and-presentation",
      severity: "error",
      from: { path: DASHBOARD_UI },
      to: {
        path: SOURCE,
        pathNot: [
          DASHBOARD_UI,
          `${DASHBOARD_CORE}index\\.ts$`,
          DESIGN_SYSTEM,
          SHARED_DOMAIN,
          `${SCHEDULE_CORE}index\\.ts$`,
          `${SCHEDULE_UI}index\\.ts$`,
          `${WORKOUT_CORE}index\\.ts$`,
        ],
      },
    },
    {
      name: "dashboard-ui-does-not-import-obsidian",
      severity: "error",
      from: { path: DASHBOARD_UI },
      to: { path: OBSIDIAN },
    },
    {
      name: "dashboard-obsidian-uses-ports-not-use-cases-or-wiring",
      severity: "error",
      from: { path: DASHBOARD_OBSIDIAN },
      to: {
        path: SOURCE,
        pathNot: [
          DASHBOARD_OBSIDIAN,
          `${DASHBOARD_APPLICATION}ports\\.ts$`,
          DASHBOARD_DOMAIN,
          SHARED_DOMAIN,
          `${SCHEDULE_OBSIDIAN}index\\.ts$`,
          `${WORKOUT_OBSIDIAN}index\\.ts$`,
        ],
      },
    },
    {
      name: "dashboard-uses-feature-entry-points",
      severity: "error",
      from: { path: DASHBOARD },
      to: {
        path: [
          SCHEDULE_CORE,
          SCHEDULE_OBSIDIAN,
          SCHEDULE_UI,
          WORKOUT_CORE,
          WORKOUT_OBSIDIAN,
          WORKOUT_UI,
        ],
        pathNot: [
          `${SCHEDULE_CORE}index\\.ts$`,
          `${SCHEDULE_OBSIDIAN}index\\.ts$`,
          `${SCHEDULE_UI}index\\.ts$`,
          `${WORKOUT_CORE}index\\.ts$`,
          `${WORKOUT_OBSIDIAN}index\\.ts$`,
          `${WORKOUT_UI}index\\.ts$`,
        ],
      },
    },
    {
      name: "dashboard-does-not-import-app",
      severity: "error",
      from: { path: DASHBOARD },
      to: { path: APP_SOURCE },
    },
    {
      name: "app-uses-dashboard-wiring",
      severity: "error",
      from: { path: APP_SOURCE },
      to: { path: DASHBOARD, pathNot: DASHBOARD_WIRING },
    },
    {
      name: "libs-do-not-import-obsidian",
      comment: "Only the app and Obsidian adapters talk to Obsidian.",
      severity: "error",
      from: { path: LIBRARIES },
      to: { path: OBSIDIAN },
    },
    {
      name: "domain-libs-do-not-import-svelte",
      comment: "The feature cores are plain TypeScript.",
      severity: "error",
      from: { path: CORE },
      to: { path: SVELTE },
    },
    {
      name: "only-obsidian-adapters-and-components-import-obsidian",
      comment:
        "Plain view logic does not depend on Obsidian. Adapters use its vault or fuzzy search API.",
      severity: "error",
      from: {
        path: [APP_SOURCE, DASHBOARD],
        pathNot: [VAULT_ADAPTERS, DASHBOARD_OBSIDIAN, DASHBOARD_WIRING, COMPONENTS],
      },
      to: { path: OBSIDIAN },
    },
    {
      name: "view-logic-does-not-import-components",
      comment:
        "Plain view logic never imports components. Mounts and public entry points may import them.",
      severity: "error",
      from: {
        path: [APP_SOURCE, WORKOUT_UI, DASHBOARD_UI, DASHBOARD],
        pathNot: [
          COMPONENTS,
          VIEW_MOUNTS,
          `${WORKOUT_UI}index\\.ts$`,
          `${DASHBOARD_UI}index\\.ts$`,
          DASHBOARD_WIRING,
        ],
      },
      to: { path: COMPONENTS },
    },
  ],
  options: {
    ...base.options,
    exclude: { path: "(^|/)dist/" },
  },
};
