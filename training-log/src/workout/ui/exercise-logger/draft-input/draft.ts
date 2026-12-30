import { RepsCount } from "../../../../domains/shared/reps-count.ts";
import { TimedSetDuration } from "../../../../domains/shared/timed-set-duration.ts";
import { Weight } from "../../../../domains/shared/weight.ts";
import type { ExerciseSet, ExerciseSetKind } from "../../../core/domain/workout.ts";
import type { BodyweightDraft, Draft, TimedDraft, WeightDraft } from "./types.ts";

const DEFAULT_REPS = RepsCount.of(8);
const DEFAULT_WEIGHT = Weight.of(20, "kg");
const DEFAULT_MINUTES = 1;
const DEFAULT_SECONDS = 0;

const weightInKilograms = (weight: Weight): Weight => Weight.of(weight.kilograms, "kg");

const initialDraft = (): WeightDraft => ({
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
        weight: weightInKilograms(set.weight),
      };
    case "bodyweight":
      return { kind: "bodyweight", repCount: set.repCount };
    case "timed":
      return {
        kind: "timed",
        duration: set.duration,
      };
  }
};

export const seedDraft = (set?: ExerciseSet): Draft =>
  set === undefined ? initialDraft() : draftOfSet(set);

export const seedAppendDraft = (
  currentSets: readonly ExerciseSet[],
  previousSets: readonly ExerciseSet[],
): Draft => seedDraft(currentSets.at(-1) ?? previousSets[0]);

export const withKind = (
  draft: Draft,
  kind: ExerciseSetKind,
  previousSets: readonly ExerciseSet[] = [],
): Draft => {
  if (draft.kind === kind) {
    return draft;
  }
  const matchingSet = previousSets.find(set => set.kind === kind);
  if (matchingSet !== undefined) {
    return draftOfSet(matchingSet);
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
      return {
        kind: "timed",
        duration: TimedSetDuration.of(DEFAULT_MINUTES, DEFAULT_SECONDS),
      };
  }
};

export const withReps = <DraftType extends WeightDraft | BodyweightDraft>(
  draft: DraftType,
  repCount: RepsCount | undefined,
): DraftType => ({
  ...draft,
  repCount,
});

export const withWeight = (
  draft: WeightDraft,
  weight: Weight | undefined,
): WeightDraft => ({
  ...draft,
  weight,
});

const timedDraftOf = (
  draft: TimedDraft,
  minutes: number | null,
  seconds: number | null,
): TimedDraft => ({
  ...draft,
  duration: TimedSetDuration.of(minutes ?? 0, seconds ?? 0),
});

export const withMinutes = (draft: TimedDraft, minutes: number | null): TimedDraft =>
  timedDraftOf(draft, minutes, draft.duration?.seconds ?? 0);

export const withSeconds = (draft: TimedDraft, seconds: number | null): TimedDraft =>
  timedDraftOf(draft, draft.duration?.minutes ?? 0, seconds);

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
      return draft.duration === undefined
        ? undefined
        : { kind: "timed", duration: draft.duration };
  }
};

const MISSING_INPUT: Record<ExerciseSetKind, string> = {
  weight: "Enter reps and weight",
  bodyweight: "Enter reps",
  timed: "Enter a time",
};

export const missingInputMessage = (kind: ExerciseSetKind): string =>
  MISSING_INPUT[kind];
