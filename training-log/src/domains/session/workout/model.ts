import type { Duration } from "../../activity/duration.ts";
import type { IsoDate } from "../../activity/iso-date.ts";
import type { RepsCount } from "../../shared/reps-count.ts";
import type { Weight } from "../../shared/weight.ts";

export type WeightedSet = {
  readonly kind: "weight";
  readonly repCount: RepsCount;
  readonly weight: Weight;
};

export type BodyweightSet = {
  readonly kind: "bodyweight";
  readonly repCount: RepsCount;
};

export type TimedSet = {
  readonly kind: "timed";
  readonly duration: Duration;
};

export type ExerciseSet = WeightedSet | BodyweightSet | TimedSet;

export type ExerciseSetKind = ExerciseSet["kind"];

export type ExerciseLog = {
  readonly name: string;
  readonly sets: readonly ExerciseSet[];
};

export type WorkoutSession = {
  readonly kind: "workout";
  readonly date: IsoDate;
  readonly exercises: readonly ExerciseLog[];
};
