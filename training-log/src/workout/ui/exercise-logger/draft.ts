import {
  Duration,
  joinMinutes,
  splitMinutes,
} from "../../../domains/shared/duration.ts";
import { RepsCount } from "../../../domains/shared/reps-count.ts";
import { Weight } from "../../../domains/shared/weight.ts";
import type { ExerciseSet, ExerciseSetKind } from "../../core/domain/workout.ts";

export type WeightDraft = {
  kind: "weight";
  repCount: RepsCount | undefined;
  weight: Weight | undefined;
};

export type BodyweightDraft = {
  kind: "bodyweight";
  repCount: RepsCount | undefined;
};

export type TimedDraft = {
  kind: "timed";
  minutes: number | null;
  seconds: number | null;
};

export type Draft = WeightDraft | BodyweightDraft | TimedDraft;

const DEFAULT_REPS = RepsCount.of(8);
const DEFAULT_WEIGHT = Weight.of(20, "kg");
const DEFAULT_MINUTES = 1;
const DEFAULT_SECONDS = 0;

const initialDraft = (): Draft => ({
  kind: "weight",
  repCount: DEFAULT_REPS,
  weight: DEFAULT_WEIGHT,
});

const draftOfSet = (set: ExerciseSet): Draft => {
  switch (set.kind) {
    case "weight":
      return {
        kind: "weight",
        repCount: set.repCount,
        weight: Weight.of(set.weight.kilograms, "kg"),
      };
    case "bodyweight":
      return { kind: "bodyweight", repCount: set.repCount };
    case "timed":
      return { kind: "timed", ...splitMinutes(set.duration.seconds) };
  }
};

export const seedDraft = (lastSet?: ExerciseSet): Draft =>
  lastSet === undefined ? initialDraft() : draftOfSet(lastSet);

export const withKind = (draft: Draft, kind: ExerciseSetKind): Draft => {
  if (draft.kind === kind) {
    return draft;
  }
  switch (kind) {
    case "weight":
      return {
        kind: "weight",
        repCount: draft.kind === "bodyweight" ? draft.repCount : undefined,
        weight: DEFAULT_WEIGHT,
      };
    case "bodyweight":
      return {
        kind: "bodyweight",
        repCount: draft.kind === "weight" ? draft.repCount : undefined,
      };
    case "timed":
      return { kind: "timed", minutes: DEFAULT_MINUTES, seconds: DEFAULT_SECONDS };
  }
};

export const withReps = (
  draft: WeightDraft | BodyweightDraft,
  value: number | null,
): WeightDraft | BodyweightDraft => ({
  ...draft,
  repCount: RepsCount.parse(value),
});

export const withWeight = (draft: WeightDraft, value: number | null): WeightDraft => ({
  ...draft,
  weight: Weight.parse(value, "kg"),
});

export const withMinutes = (draft: TimedDraft, value: number | null): TimedDraft => ({
  ...draft,
  minutes: value,
});

export const withSeconds = (draft: TimedDraft, value: number | null): TimedDraft => ({
  ...draft,
  seconds: value,
});

const timedSet = (
  minutes: number | null,
  seconds: number | null,
): ExerciseSet | undefined => {
  const duration = Duration.fromSeconds(
    joinMinutes(Math.round(minutes ?? 0), Math.round(seconds ?? 0)),
  );
  return duration === undefined ? undefined : { kind: "timed", duration };
};

export const setFromDraft = (draft: Draft): ExerciseSet | undefined => {
  switch (draft.kind) {
    case "weight":
      return draft.repCount === undefined || draft.weight === undefined
        ? undefined
        : { kind: "weight", repCount: draft.repCount, weight: draft.weight };
    case "bodyweight":
      return draft.repCount === undefined
        ? undefined
        : { kind: "bodyweight", repCount: draft.repCount };
    case "timed":
      return timedSet(draft.minutes, draft.seconds);
  }
};

const MISSING_INPUT: Record<ExerciseSetKind, string> = {
  weight: "Enter reps and weight",
  bodyweight: "Enter reps",
  timed: "Enter a time",
};

export const missingInputMessage = (kind: ExerciseSetKind): string =>
  MISSING_INPUT[kind];
