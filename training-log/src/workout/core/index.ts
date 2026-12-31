export {
  type RankExerciseMatches,
  type SessionChange,
  type SetChange,
  type SetTarget,
  type UpdateWorkoutSession,
} from "./application/ports.ts";
export {
  logExercise,
  logSet,
  removeSet,
  replaceSet,
  searchExercises,
} from "./application/use-cases.ts";
export { BUILT_IN_CATALOG } from "./domain/built-in-catalog.ts";
export {
  isKnownExercise,
  mergeCatalog,
  resolveExerciseKey,
  type SearchEntry,
} from "./domain/exercise-catalog.ts";
export { ExerciseKey } from "./domain/exercise-key.ts";
export { setsFromLastExerciseLog } from "./domain/workout-history.ts";
export type {
  BodyweightSet,
  ExerciseLog,
  ExerciseNotFound,
  ExerciseSet,
  ExerciseSetKind,
  TimedSet,
  WorkoutSession,
} from "./domain/workout.ts";
