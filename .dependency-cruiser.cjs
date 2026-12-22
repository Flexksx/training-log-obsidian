const base = require('./config/dependency-cruiser.base.cjs');

const SOURCE = '^training-log/src/';
const WORKOUT_SOURCE = `${SOURCE}domains/workout/`;
const LIBRARIES = '^training-log/src/(domains/activity|domains/workout|design-system)/';
const CORE = `${SOURCE}domains/`;
const APP_SOURCE = `${SOURCE}app/`;
const PLUGIN_ENTRY = `${APP_SOURCE}main\\.ts$`;
const VAULT_ADAPTERS = `${APP_SOURCE}(main|notes|dashboard/load-dashboard)\\.ts$`;
const OBSIDIAN = '(^|node_modules/)obsidian(/|$)';
const SVELTE = 'node_modules/svelte/';
const CONFIG_FILES = '\\.config\\.(js|mjs|cjs)$';
const COMPONENTS = '\\.svelte$';
const COMPONENT_OR_STATE = '\\.svelte(\\.ts)?$';

const baseRules = base.forbidden.map(rule => {
  if (rule.name === 'no-dev-deps-in-production') {
    return {
      ...rule,
      from: { ...rule.from, pathNot: [...rule.from.pathNot, CONFIG_FILES] },
      to: { ...rule.to, pathNot: OBSIDIAN, dependencyTypesNot: ['npm-peer'] },
    };
  }
  if (rule.name === 'no-duplicate-dep-types') {
    return { ...rule, to: { ...rule.to, pathNot: SVELTE } };
  }
  if (rule.name === 'no-orphans') {
    return { ...rule, from: { ...rule.from, pathNot: [...rule.from.pathNot, PLUGIN_ENTRY, CONFIG_FILES] } };
  }
  return rule;
});

module.exports = {
  ...base,
  forbidden: [
    ...baseRules,
    {
      name: 'imports-resolve',
      comment: 'A package an import needs must be in the package.json.',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true, pathNot: OBSIDIAN },
    },
    {
      name: 'libs-do-not-import-each-other',
      comment: 'The app composes the domain and design-system modules. A module never depends on a sibling module.',
      severity: 'error',
      from: { path: LIBRARIES },
      to: { path: LIBRARIES, pathNot: '^training-log/src/$1/' },
    },
    {
      name: 'libs-do-not-import-apps',
      severity: 'error',
      from: { path: LIBRARIES },
      to: { path: APP_SOURCE },
    },
    {
      name: 'workout-domain-does-not-import-outer-layers',
      severity: 'error',
      from: { path: `${WORKOUT_SOURCE}domain/` },
      to: { path: `${WORKOUT_SOURCE}(application|adapter|data)/` },
    },
    {
      name: 'workout-application-does-not-import-adapters-or-data',
      severity: 'error',
      from: { path: `${WORKOUT_SOURCE}application/` },
      to: { path: `${WORKOUT_SOURCE}(adapter|data)/` },
    },
    {
      name: 'libs-do-not-import-obsidian',
      comment: 'Only the app talks to Obsidian.',
      severity: 'error',
      from: { path: LIBRARIES },
      to: { path: OBSIDIAN },
    },
    {
      name: 'domain-libs-do-not-import-svelte',
      comment: 'activity and workout are plain TypeScript. Only design-system uses Svelte.',
      severity: 'error',
      from: { path: CORE },
      to: { path: SVELTE },
    },
    {
      name: 'only-vault-adapters-import-obsidian',
      comment: 'Components and view logic receive data. main.ts, notes.ts and load-dashboard.ts read and write the vault.',
      severity: 'error',
      from: { path: APP_SOURCE, pathNot: [VAULT_ADAPTERS, COMPONENTS] },
      to: { path: OBSIDIAN },
    },
    {
      name: 'view-logic-does-not-import-components',
      comment: 'Plain .ts modules hold view logic. They never depend on a component.',
      severity: 'error',
      from: { path: APP_SOURCE, pathNot: [COMPONENT_OR_STATE, PLUGIN_ENTRY] },
      to: { path: COMPONENTS },
    },
  ],
  options: {
    ...base.options,
    exclude: { path: '(^|/)dist/' },
  },
};
