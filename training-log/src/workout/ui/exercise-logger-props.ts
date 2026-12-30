import type { ComponentType } from "react";
import type { RankExerciseMatches, SetTarget } from "../core/application/ports.ts";
import type { ExerciseKey } from "../core/domain/exercise-key.ts";
import type { ExerciseSet, WorkoutSession } from "../core/domain/workout.ts";

export type IconComponent = ComponentType<{ name: string }>;

export type ExerciseLoggerProps = {
  Icon: IconComponent;
  readSession: () => Promise<WorkoutSession>;
  watchSession: (onChange: () => void) => () => void;
  loadWorkoutHistory: () => Promise<readonly WorkoutSession[]>;
  rankMatches: RankExerciseMatches;
  onAddExercise: (key: ExerciseKey) => Promise<WorkoutSession>;
  onLogSet: (key: ExerciseKey, set: ExerciseSet) => Promise<WorkoutSession>;
  onReplaceSet: (target: SetTarget, set: ExerciseSet) => Promise<WorkoutSession>;
  onRemoveSet: (target: SetTarget) => Promise<WorkoutSession>;
  notify: (message: string) => void;
};
