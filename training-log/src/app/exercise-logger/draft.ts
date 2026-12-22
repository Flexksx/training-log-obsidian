import { Duration } from "../../domains/shared/duration.ts";
import { RepsCount } from "../../domains/shared/reps-count.ts";
import { Weight } from "../../domains/shared/weight.ts";
import { joinMinutes, splitMinutes } from "../../domains/workout/adapter/set-format.ts";
import { BUILT_IN_CATALOG } from "../../domains/workout/data/built-in-catalog.ts";
import { catalogEntryOf } from "../../domains/workout/domain/catalog.ts";
import type {
  ExerciseSet,
  ExerciseSetKind,
} from "../../domains/workout/domain/workout.ts";

export type Draft = {
  kind: ExerciseSetKind;
  reps: number | null;
  kilograms: number | null;
  minutes: number | null;
  seconds: number | null;
};

export type DraftField = Exclude<keyof Draft, "kind">;

const DEFAULT_DRAFT: Draft = {
  kind: "weight",
  reps: 8,
  kilograms: 20,
  minutes: 1,
  seconds: 0,
};
const REP_STEP = 1;
const KILOGRAM_STEP = 2.5;
const MINUTE_STEP = 1;
const SECOND_STEP = 5;

export const KIND_OPTIONS = [
  { value: "weight", label: "Weight" },
  { value: "bodyweight", label: "Body weight" },
  { value: "timed", label: "Time" },
] as const satisfies readonly { value: ExerciseSetKind; label: string }[];

export const KIND_FIELDS: Record<
  ExerciseSetKind,
  readonly { label: string; field: DraftField; step: number }[]
> = {
  weight: [
    { label: "Reps", field: "reps", step: REP_STEP },
    { label: "Weight (kg)", field: "kilograms", step: KILOGRAM_STEP },
  ],
  bodyweight: [{ label: "Reps", field: "reps", step: REP_STEP }],
  timed: [
    { label: "Min", field: "minutes", step: MINUTE_STEP },
    { label: "Sec", field: "seconds", step: SECOND_STEP },
  ],
};

const weightSet = (reps: number, kilograms: number): ExerciseSet | undefined => {
  const repCount = RepsCount.parse(reps);
  const weight = Weight.parse(kilograms);
  if (repCount === undefined || weight === undefined) {
    return undefined;
  }
  return { kind: "weight", repCount, weight };
};

const bodyweightSet = (reps: number): ExerciseSet | undefined => {
  const repCount = RepsCount.parse(reps);
  return repCount === undefined ? undefined : { kind: "bodyweight", repCount };
};

const timedSet = (seconds: number): ExerciseSet | undefined => {
  const duration = Duration.parse(`${Math.round(seconds)} s`);
  return duration === undefined ? undefined : { kind: "timed", duration };
};

const draftFieldsOf = (set: ExerciseSet): Partial<Draft> => {
  switch (set.kind) {
    case "weight":
      return {
        kind: set.kind,
        reps: set.repCount.value,
        kilograms: set.weight.kilograms,
      };
    case "bodyweight":
      return { kind: set.kind, reps: set.repCount.value };
    case "timed":
      return { kind: set.kind, ...splitMinutes(set.duration.seconds) };
  }
};

export const seedDraft = (
  exerciseName: string,
  lastSetToday?: ExerciseSet,
  firstSetLastTime?: ExerciseSet,
): Draft => {
  const seed = lastSetToday ?? firstSetLastTime;
  const kind = catalogEntryOf(BUILT_IN_CATALOG, exerciseName)?.kind;
  return { ...DEFAULT_DRAFT, ...(kind && { kind }), ...(seed && draftFieldsOf(seed)) };
};

export const withField = (
  draft: Draft,
  field: DraftField,
  value: number | null,
): Draft => {
  const next = { ...draft };
  next[field] = value;
  return next;
};

export const setFromDraft = (draft: Draft): ExerciseSet | undefined => {
  switch (draft.kind) {
    case "weight":
      return weightSet(Math.round(draft.reps ?? 0), draft.kilograms ?? 0);
    case "bodyweight":
      return bodyweightSet(Math.round(draft.reps ?? 0));
    case "timed":
      return timedSet(
        joinMinutes(Math.round(draft.minutes ?? 0), Math.round(draft.seconds ?? 0)),
      );
  }
};

const MISSING_INPUT: Record<ExerciseSetKind, string> = {
  weight: "Enter reps and weight",
  bodyweight: "Enter reps",
  timed: "Enter a time",
};

export const missingInputMessage = (kind: ExerciseSetKind): string =>
  MISSING_INPUT[kind];
