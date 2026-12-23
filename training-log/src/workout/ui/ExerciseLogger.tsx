import { useEffect, useReducer, useSyncExternalStore } from "react";
import { Text } from "../../design-system/Text.tsx";
import { Theme } from "../../design-system/Theme.tsx";
import type { SetTarget } from "../core/application/ports.ts";
import { BUILT_IN_CATALOG } from "../core/domain/built-in-catalog.ts";
import { mergeCatalog } from "../core/domain/exercise-catalog.ts";
import type { ExerciseKey } from "../core/domain/exercise-key.ts";
import type { ExerciseLog, ExerciseSet } from "../core/domain/workout.ts";
import {
  type Draft,
  missingInputMessage,
  seedDraft,
  setFromDraft,
} from "./exercise-logger/draft.ts";
import { ExerciseCard } from "./exercise-logger/ExerciseCard.tsx";
import {
  type ExercisePanel,
  focusedExerciseOf,
} from "./exercise-logger/exercise-panel.ts";
import type { ExerciseLoggerProps } from "./exercise-logger-props.ts";
import { AddExercise } from "./exercise-search-bar/AddExercise.tsx";
import { searchViewOf } from "./exercise-search-bar/search-state.ts";
import {
  initialLoggerLoadState,
  loggerLoadViewOf,
  updateLoggerLoadState,
} from "./logger-load-state.ts";

export const ExerciseLogger = ({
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
}: ExerciseLoggerProps) => {
  const uiState = useSyncExternalStore(ui.subscribe, () => ui.value);
  const [loadState, dispatchLoad] = useReducer(
    updateLoggerLoadState,
    initialLoggerLoadState(),
  );

  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      void readSession().then(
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
  }, [readSession, watchSession]);

  useEffect(() => {
    let current = true;
    void loadRecentKeys().then(
      recentKeys => {
        if (current) {
          dispatchLoad({ type: "recentKeysLoaded", recentKeys });
        }
      },
      (error: Error) => {
        if (current) {
          dispatchLoad({ type: "recentKeysFailed", error });
        }
      },
    );
    return () => {
      current = false;
    };
  }, [loadRecentKeys]);

  const showError = (error: Error) => notify(`Exercise logger: ${error.message}`);

  const addExercise = (key: ExerciseKey) =>
    void onAddExercise(key).then(
      () => ui.dispatch({ type: "exerciseAdded", name: key.name }),
      showError,
    );

  const changeQuery = (query: string) => ui.dispatch({ type: "search", query });
  const closeAdd = () => ui.dispatch({ type: "closeAdd" });

  const submitDraft = (draft: Readonly<Draft>, submit: (set: ExerciseSet) => void) => {
    const set = setFromDraft(draft);
    if (set === undefined) {
      notify(missingInputMessage(draft.kind));
      return;
    }
    submit(set);
  };

  const saveEdit = (target: SetTarget, set: ExerciseSet) => {
    const current = uiState.focus;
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

  const view = loggerLoadViewOf(loadState);

  switch (view.kind) {
    case "loading":
      return <Theme>{null}</Theme>;
    case "failed":
      return (
        <Theme>
          <Text variant="error">Exercise logger error: {view.error.message}</Text>
        </Theme>
      );
    case "ready": {
      const { session, recentKeys } = view;
      const takenKeys = session.exercises.map(exercise => exercise.key);
      const catalog = mergeCatalog(BUILT_IN_CATALOG, recentKeys);
      const focus = uiState.focus;
      const focusedExercise = focusedExerciseOf(session.exercises, focus);
      const searchView = searchViewOf(uiState.search, takenKeys, {
        changeQuery,
        add: addExercise,
        close: closeAdd,
      });

      const appendingPanel = (
        exercise: ExerciseLog,
      ): Extract<ExercisePanel, { kind: "appending" }> => {
        const { key, sets } = exercise;
        const draft = uiState.drafts[key.name] ?? seedDraft(sets.at(-1));
        return {
          kind: "appending",
          draft,
          changeDraft: draft =>
            ui.dispatch({ type: "saveDraft", name: key.name, draft }),
          submit: () =>
            submitDraft(draft, set => void onLogSet(key, set).catch(showError)),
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
          return {
            kind: "collapsed",
            select: () => ui.dispatch({ type: "select", name: exercise.key.name }),
          };
        }
        switch (focus.kind) {
          case "last-exercise":
          case "appending":
            return appendingPanel(exercise);
          case "editing-set":
            if (exercise.key.name !== focus.target.key.name) {
              return appendingPanel(exercise);
            }
            return {
              kind: "editing-set",
              number: focus.target.index + 1,
              draft: focus.draft,
              changeDraft: draft => ui.dispatch({ type: "changeEdit", draft }),
              submit: () =>
                submitDraft(focus.draft, set => saveEdit(focus.target, set)),
              cancel: () => ui.dispatch({ type: "cancelEdit" }),
            };
          case "saving-set":
            if (exercise.key.name !== focus.target.key.name) {
              return appendingPanel(exercise);
            }
            return { kind: "saving-set", number: focus.target.index + 1 };
        }
      };

      return (
        <Theme>
          <div className="exercise-logger">
            {session.exercises.map((exercise, index) => (
              <ExerciseCard
                key={index}
                exercise={exercise}
                panel={panelFor(exercise)}
              />
            ))}
            <AddExercise
              catalog={catalog}
              takenKeys={takenKeys}
              rankMatches={rankMatches}
              view={searchView}
            />
          </div>
        </Theme>
      );
    }
  }
};
