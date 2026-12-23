import type { RankExerciseMatches, SetTarget } from "../core/application/ports.ts";
import type { ExerciseKey } from "../core/domain/exercise-key.ts";
import type { ExerciseSet, WorkoutSession } from "../core/domain/workout.ts";
import type { ExerciseLoggerState } from "./exercise-logger-state.svelte.ts";

export type ExerciseLoggerProps = {
  ui: ExerciseLoggerState;
  readSession: () => Promise<WorkoutSession>;
  watchSession: (onChange: () => void) => () => void;
  loadRecentKeys: () => Promise<ExerciseKey[]>;
  rankMatches: RankExerciseMatches;
  onAddExercise: (key: ExerciseKey) => Promise<WorkoutSession>;
  onLogSet: (key: ExerciseKey, set: ExerciseSet) => Promise<WorkoutSession>;
  onReplaceSet: (target: SetTarget, set: ExerciseSet) => Promise<WorkoutSession>;
  onRemoveSet: (target: SetTarget) => Promise<WorkoutSession>;
  notify: (message: string) => void;
};
