<script lang="ts">
  import type { Snippet } from "svelte";
  import Text from "../../design-system/Text.svelte";
  import Theme from "../../design-system/Theme.svelte";
  import type { SetTarget } from "../core/application/ports.ts";
  import { BUILT_IN_CATALOG } from "../core/domain/built-in-catalog.ts";
  import { mergeCatalog } from "../core/domain/exercise-catalog.ts";
  import type { ExerciseKey } from "../core/domain/exercise-key.ts";
  import type {
    ExerciseLog,
    ExerciseSet,
    WorkoutSession,
  } from "../core/domain/workout.ts";
  import { setsFromLastExerciseLog } from "../core/domain/workout-history.ts";
  import {
    missingInputMessage,
    seedAppendDraft,
    setFromDraft,
    withKind,
  } from "./exercise-logger/draft-input/draft.ts";
  import type { Draft } from "./exercise-logger/draft-input/types.ts";
  import ExerciseCard from "./exercise-logger/ExerciseCard.svelte";
  import {
    type ExercisePanel,
    focusedExerciseOf,
  } from "./exercise-logger/exercise-panel.ts";
  import type { SetRowActions } from "./exercise-logger/SetRow.svelte";
  import type { ExerciseLoggerProps } from "./exercise-logger-props.ts";
  import AddExercise from "./exercise-search-bar/AddExercise.svelte";
  import {
    type CatalogSearch,
    closedSearch,
    searchFor,
    searchViewOf,
  } from "./exercise-search-bar/search-state.ts";
  import {
    initialLoggerLoadState,
    type LoggerLoadAction,
    type LoggerLoadView,
    loggerLoadViewOf,
    updateLoggerLoadState,
  } from "./logger-load-state.ts";
  import {
    initialLoggerState,
    type LoggerAction,
    updateLoggerState,
  } from "./logger-state.ts";

  let {
    Icon,
    readSession,
    watchSession,
    loadWorkoutHistory,
    rankMatches,
    onAddExercise,
    onLogSet,
    onReplaceSet,
    onRemoveSet,
    notify,
  }: ExerciseLoggerProps = $props();

  let loggerState = $state.raw(initialLoggerState());
  let loadState = $state.raw(initialLoggerLoadState());

  const dispatch = (action: LoggerAction) => {
    loggerState = updateLoggerState(loggerState, action);
  };
  const dispatchLoad = (action: LoggerLoadAction) => {
    loadState = updateLoggerLoadState(loadState, action);
  };

  $effect(() => {
    const read = readSession;
    let mounted = true;
    const refresh = () => {
      void read().then(
        session => {
          if (mounted) {
            dispatchLoad({ type: "sessionLoaded", session });
          }
        },
        (error: Error) => {
          if (mounted) {
            dispatchLoad({ type: "sessionFailed", error });
          }
        },
      );
    };
    const unwatch = watchSession(refresh);
    refresh();
    return () => {
      mounted = false;
      unwatch();
    };
  });

  $effect(() => {
    let current = true;
    void loadWorkoutHistory().then(
      history => {
        if (current) {
          dispatchLoad({ type: "historyLoaded", history });
        }
      },
      (error: Error) => {
        if (current) {
          dispatchLoad({ type: "historyFailed", error });
        }
      },
    );
    return () => {
      current = false;
    };
  });

  const showError = (error: Error) => notify(`Exercise logger: ${error.message}`);

  const addExercise = (key: ExerciseKey) =>
    void onAddExercise(key).then(
      () => dispatch({ type: "exerciseAdded", name: key.name }),
      showError,
    );

  const changeQuery = (query: string): CatalogSearch => {
    dispatch({ type: "search", query });
    return searchFor(query);
  };
  const closeAdd = (): CatalogSearch => {
    dispatch({ type: "closeAdd" });
    return closedSearch();
  };

  const submitDraft = (draft: Readonly<Draft>, submit: (set: ExerciseSet) => void) => {
    const set = setFromDraft(draft);
    if (set === undefined) {
      notify(missingInputMessage(draft.kind));
      return;
    }
    submit(set);
  };

  const rowActionsFor =
    (exercise: ExerciseLog): ((index: number) => SetRowActions) =>
    index => {
      const { key, sets } = exercise;
      const target = { key, index, expectedSets: sets };
      return {
        edit: () => dispatch({ type: "editSet", target }),
        remove: () => void onRemoveSet(target).catch(showError),
      };
    };

  const saveEdit = (target: SetTarget, set: ExerciseSet) => {
    const current = loggerState.focus;
    if (current.kind !== "editing-set" || current.target !== target) {
      return;
    }
    dispatch({ type: "saveEdit", target });
    void onReplaceSet(target, set).then(
      () => dispatch({ type: "editSaved", target }),
      (error: Error) => {
        dispatch({ type: "editSaveFailed", target });
        showError(error);
      },
    );
  };

  const appendingPanel = (
    exercise: ExerciseLog,
    history: readonly WorkoutSession[],
  ): Extract<ExercisePanel, { kind: "appending" }> => {
    const { key, sets } = exercise;
    const previousSets = setsFromLastExerciseLog(key, history);
    const draft =
      loggerState.drafts[key.name] ?? seedAppendDraft(sets, previousSets);
    const changeDraft = (next: Readonly<Draft>) => {
      dispatch({ type: "saveDraft", name: key.name, draft: next });
      return next;
    };
    return {
      kind: "appending",
      draft,
      changeDraft,
      selectKind: kind => changeDraft(withKind(draft, kind, previousSets)),
      submit: () =>
        submitDraft(draft, set => void onLogSet(key, set).catch(showError)),
    };
  };

  const panelFor = (
    exercise: ExerciseLog,
    focusedExercise: ExerciseLog | undefined,
    history: readonly WorkoutSession[],
  ): ExercisePanel => {
    if (exercise !== focusedExercise) {
      return {
        kind: "collapsed",
        select: () => dispatch({ type: "select", name: exercise.key.name }),
      };
    }
    const { focus } = loggerState;
    switch (focus.kind) {
      case "last-exercise":
      case "appending":
        return appendingPanel(exercise, history);
      case "editing-set": {
        if (exercise.key.name !== focus.target.key.name) {
          return appendingPanel(exercise, history);
        }
        const changeDraft = (draft: Readonly<Draft>) => {
          dispatch({ type: "changeEdit", draft });
          return draft;
        };
        return {
          kind: "editing-set",
          number: focus.target.index + 1,
          draft: focus.draft,
          changeDraft,
          selectKind: kind => changeDraft(withKind(focus.draft, kind)),
          submit: () =>
            submitDraft(focus.draft, set => saveEdit(focus.target, set)),
          cancel: () => dispatch({ type: "cancelEdit" }),
        };
      }
      case "saving-set":
        if (exercise.key.name !== focus.target.key.name) {
          return appendingPanel(exercise, history);
        }
        return { kind: "saving-set", number: focus.target.index + 1 };
    }
  };

  type LoggerViewSnippet<Kind extends LoggerLoadView["kind"]> = Snippet<
    [Extract<LoggerLoadView, { kind: Kind }>]
  >;
  type RenderLoggerView = Snippet<[LoggerLoadView]>;

  const loggerViews: {
    [Kind in LoggerLoadView["kind"]]: LoggerViewSnippet<Kind>;
  } = {
    loading: loadingView,
    failed: failedView,
    ready: readyView,
  };

  const view = $derived(loggerLoadViewOf(loadState));
  const View = $derived(loggerViews[view.kind] as RenderLoggerView);
</script>

<Theme>
  {@render View(view)}
</Theme>

{#snippet failedView(failed: Extract<LoggerLoadView, { kind: "failed" }>)}
  <Text variant="error">Exercise logger error: {failed.error.message}</Text>
{/snippet}

{#snippet loadingView()}{/snippet}

{#snippet readyView(ready: Extract<LoggerLoadView, { kind: "ready" }>)}
  {const { session, history } = $derived(ready)}
  {const takenKeys = $derived(session.exercises.map(exercise => exercise.key))}
  {const recentKeys = $derived(
    history.flatMap(workout => workout.exercises.map(exercise => exercise.key)),
  )}
  {const catalog = $derived(mergeCatalog(BUILT_IN_CATALOG, recentKeys))}
  {const focusedExercise = $derived(focusedExerciseOf(session.exercises, loggerState.focus))}
  {const searchView = $derived(searchViewOf(loggerState.search, takenKeys, {
    changeQuery,
    add: addExercise,
    close: closeAdd,
  }))}
  <div class="exercise-logger">
    {#each session.exercises as exercise, index (index)}
      <ExerciseCard
        {exercise}
        panel={panelFor(exercise, focusedExercise, history)}
        rowActions={rowActionsFor(exercise)}
        {Icon}
      />
    {/each}
    <AddExercise {catalog} {takenKeys} {rankMatches} view={searchView} />
  </div>
{/snippet}
