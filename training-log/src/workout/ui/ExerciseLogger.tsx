import { useEffect, useReducer } from "react";
import { Text } from "../../design-system/Text.tsx";
import { Theme } from "../../design-system/Theme.tsx";
import type { SetTarget } from "../core/application/ports.ts";
import { BUILT_IN_CATALOG } from "../core/domain/built-in-catalog.ts";
import { mergeCatalog } from "../core/domain/exercise-catalog.ts";
import type { ExerciseKey } from "../core/domain/exercise-key.ts";
import type { ExerciseLog, ExerciseSet } from "../core/domain/workout.ts";
import { setsFromLastExerciseLog } from "../core/domain/workout-history.ts";
import {
  missingInputMessage,
  seedAppendDraft,
  setFromDraft,
  withKind,
} from "./exercise-logger/draft-input/draft.ts";
import type { Draft } from "./exercise-logger/draft-input/types.ts";
import { ExerciseCard } from "./exercise-logger/exercise-card.tsx";
import {
  type ExercisePanel,
  focusedExerciseOf,
} from "./exercise-logger/exercise-panel.ts";
import type { SetRowActions } from "./exercise-logger/set-row.tsx";
import type { ExerciseLoggerProps } from "./exercise-logger-props.ts";
import { AddExercise } from "./exercise-search-bar/add-exercise.tsx";
import {
  type CatalogSearch,
  closedSearch,
  searchFor,
  searchViewOf,
} from "./exercise-search-bar/search-state.ts";
import {
  initialLoggerLoadState,
  loggerLoadViewOf,
  updateLoggerLoadState,
} from "./logger-load-state.ts";
import { initialLoggerState, updateLoggerState } from "./logger-state.ts";

export const ExerciseLogger = ({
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
}: ExerciseLoggerProps) => {
  const [loggerState, dispatch] = useReducer(updateLoggerState, initialLoggerState());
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
  }, [loadWorkoutHistory]);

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
      const { session, history } = view;
      const takenKeys = session.exercises.map(exercise => exercise.key);
      const recentKeys = history.flatMap(workout =>
        workout.exercises.map(exercise => exercise.key),
      );
      const catalog = mergeCatalog(BUILT_IN_CATALOG, recentKeys);
      const focus = loggerState.focus;
      const focusedExercise = focusedExerciseOf(session.exercises, focus);
      const searchView = searchViewOf(loggerState.search, takenKeys, {
        changeQuery,
        add: addExercise,
        close: closeAdd,
      });

      const appendingPanel = (
        exercise: ExerciseLog,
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

      const panelFor = (exercise: ExerciseLog): ExercisePanel => {
        if (exercise !== focusedExercise) {
          return {
            kind: "collapsed",
            select: () => dispatch({ type: "select", name: exercise.key.name }),
          };
        }
        switch (focus.kind) {
          case "last-exercise":
          case "appending":
            return appendingPanel(exercise);
          case "editing-set": {
            if (exercise.key.name !== focus.target.key.name) {
              return appendingPanel(exercise);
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
                rowActions={rowActionsFor(exercise)}
                Icon={Icon}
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
