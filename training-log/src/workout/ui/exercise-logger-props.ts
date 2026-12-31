import type { Component } from "svelte";
import type {
  ExerciseKey,
  ExerciseSet,
  RankExerciseMatches,
  SetTarget,
  WorkoutSession,
} from "../core/index.ts";

export type IconComponent = Component<{ name: string }>;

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
