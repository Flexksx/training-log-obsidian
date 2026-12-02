export type ExerciseSet =
  | { kind: "weight"; reps: number; kilograms: number }
  | { kind: "body"; reps: number }
  | { kind: "time"; seconds: number };

export type SetKind = ExerciseSet["kind"];

export const weightSet = (reps: number, kilograms: number): ExerciseSet | undefined =>
  reps > 0 && kilograms > 0 ? { kind: "weight", reps, kilograms } : undefined;

export const bodySet = (reps: number): ExerciseSet | undefined => (reps > 0 ? { kind: "body", reps } : undefined);

export const timedSet = (seconds: number): ExerciseSet | undefined =>
  seconds > 0 ? { kind: "time", seconds } : undefined;
