<script lang="ts">
  import Text from "../../design-system/Text.svelte";
  import Theme from "../../design-system/Theme.svelte";
  import type { SetTarget } from "../core/application/ports.ts";
  import { BUILT_IN_CATALOG } from "../core/domain/built-in-catalog.ts";
  import { mergeCatalog } from "../core/domain/exercise-catalog.ts";
  import type { ExerciseKey } from "../core/domain/exercise-key.ts";
  import type { ExerciseLog, ExerciseSet, WorkoutSession } from "../core/domain/workout.ts";
  import { type Draft, missingInputMessage, seedDraft, setFromDraft } from "./exercise-logger/draft.ts";
  import ExerciseCard from "./exercise-logger/ExerciseCard.svelte";
  import { type ExercisePanel, focusedExerciseName } from "./exercise-logger/exercise-panel.ts";
  import type { ExerciseLoggerProps } from "./exercise-logger-props.ts";
  import AddExercise from "./exercise-search-bar/AddExercise.svelte";
  import type { ExerciseSearchView } from "./exercise-search-bar/search-state.ts";

  let {
    ui,
    readSession,
    watchSession,
    loadRecentKeys,
    rankMatches,
    onAddExercise,
    onLogSet,
    onReplaceSet,
    onRemoveSet,
    notify,
  }: ExerciseLoggerProps = $props();

  let session = $state.raw<WorkoutSession>();
  let recentKeys = $state.raw<ExerciseKey[]>();
  let loadError = $state<Error>();

  $effect(() => {
    let mounted = true;
    const refresh = () => {
      void readSession().then(loaded => {
        if (mounted) {
          session = loaded;
        }
      }, (error: Error) => {
        if (mounted) {
          loadError = error;
        }
      });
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
    void loadRecentKeys().then(loaded => {
      if (current) {
        recentKeys = loaded;
      }
    }, (error: Error) => {
      if (current) {
        loadError = error;
      }
    });
    return () => {
      current = false;
    };
  });

  const takenKeys = $derived(session?.exercises.map(exercise => exercise.key) ?? []);
  const catalog = $derived(mergeCatalog(BUILT_IN_CATALOG, recentKeys ?? []));
  const focus = $derived(ui.value.focus);
  const focusedName = $derived(focusedExerciseName(focus));
  const focusedExercise = $derived(
    session?.exercises.find(exercise => exercise.key.name === focusedName) ?? session?.exercises.at(-1),
  );

  const showError = (error: Error) => notify(`Exercise logger: ${error.message}`);

  const addExercise = (key: ExerciseKey) =>
    void onAddExercise(key).then(
      () => ui.dispatch({ type: "exerciseAdded", name: key.name }),
      showError,
    );

  const changeQuery = (query: string) => ui.dispatch({ type: "search", query });

  const searchView: ExerciseSearchView = $derived.by(() => {
    const { search } = ui.value;
    switch (search.kind) {
      case "closed":
        return takenKeys.length === 0
          ? { kind: "first-exercise", query: "", changeQuery, add: addExercise }
          : { kind: "closed", open: () => changeQuery("") };
      case "searching":
        return takenKeys.length === 0
          ? { kind: "first-exercise", query: search.query, changeQuery, add: addExercise }
          : {
              kind: "searching",
              query: search.query,
              changeQuery,
              add: addExercise,
              close: () => ui.dispatch({ type: "closeAdd" }),
            };
    }
  });

  const submitDraft = (draft: Readonly<Draft>, submit: (set: ExerciseSet) => void) => {
    const set = setFromDraft(draft);
    if (set === undefined) {
      notify(missingInputMessage(draft.kind));
      return;
    }
    submit(set);
  };

  const saveEdit = (target: SetTarget, set: ExerciseSet) => {
    const current = ui.value.focus;
    if (current.kind !== "editing-set" || current.target !== target) {
      return;
    }
    ui.dispatch({ type: "saveEdit", target });
    void onReplaceSet(target, set).then(
      () => ui.dispatch({ type: "editSaved", target }),
      (error: Error) => {
        ui.dispatch({ type: "editSaveFailed", target });
        showError(error);
      },
    );
  };

  const appendingPanel = (exercise: ExerciseLog): Extract<ExercisePanel, { kind: "appending" }> => {
    const { key, sets } = exercise;
    const draft = ui.value.drafts[key.name] ?? seedDraft(sets.at(-1));
    return {
      kind: "appending",
      draft,
      changeDraft: draft => ui.dispatch({ type: "saveDraft", name: key.name, draft }),
      submit: () => submitDraft(draft, set => void onLogSet(key, set).catch(showError)),
      rowActions: index => {
        const target = { key, index, expectedSets: sets };
        return {
          edit: () => ui.dispatch({ type: "editSet", target }),
          remove: () => void onRemoveSet(target).catch(showError),
        };
      },
    };
  };

  const panelFor = (exercise: ExerciseLog): ExercisePanel => {
    if (exercise !== focusedExercise) {
      return { kind: "collapsed", select: () => ui.dispatch({ type: "select", name: exercise.key.name }) };
    }
    const current = focus;
    if (exercise.key.name !== focusedName) {
      return appendingPanel(exercise);
    }
    switch (current.kind) {
      case "last-exercise":
      case "appending":
        return appendingPanel(exercise);
      case "editing-set":
        return {
          kind: "editing-set",
          number: current.target.index + 1,
          draft: current.draft,
          changeDraft: draft => ui.dispatch({ type: "changeEdit", draft }),
          submit: () => submitDraft(current.draft, set => saveEdit(current.target, set)),
          cancel: () => ui.dispatch({ type: "cancelEdit" }),
        };
      case "saving-set":
        return { kind: "saving-set", number: current.target.index + 1 };
    }
  };
</script>

<Theme>
  {#if loadError}
    <Text variant="error">Exercise logger error: {loadError.message}</Text>
  {:else if recentKeys && session}
    <div class="exercise-logger">
      {#each session.exercises as exercise, index (index)}
        <ExerciseCard {exercise} panel={panelFor(exercise)} />
      {/each}
      <AddExercise
        {catalog}
        {takenKeys}
        {rankMatches}
        view={searchView}
      />
    </div>
  {/if}
</Theme>

<style>
  .exercise-logger {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-s);
    margin: var(--ds-space-xs) 0 var(--ds-space-l);
    container-type: inline-size;
  }
</style>
