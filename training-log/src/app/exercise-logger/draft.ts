import { joinMinutes, splitMinutes } from "../../domains/workout/adapter/set-format.ts";
import { BUILT_IN_CATALOG } from "../../domains/workout/data/built-in-catalog.ts";
import { catalogEntryOf } from "../../domains/workout/domain/catalog.ts";
import {
  bodySet,
  type ExerciseSet,
  type SetKind,
  timedSet,
  weightSet,
} from "../../domains/workout/domain/exercise-set.ts";

export type Draft = {
  kind: SetKind;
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
  { value: "body", label: "Body weight" },
  { value: "time", label: "Time" },
] as const satisfies readonly { value: SetKind; label: string }[];

export const KIND_FIELDS: Record<
  SetKind,
  readonly { label: string; field: DraftField; step: number }[]
> = {
  weight: [
    { label: "Reps", field: "reps", step: REP_STEP },
    { label: "Weight (kg)", field: "kilograms", step: KILOGRAM_STEP },
  ],
  body: [{ label: "Reps", field: "reps", step: REP_STEP }],
  time: [
    { label: "Min", field: "minutes", step: MINUTE_STEP },
    { label: "Sec", field: "seconds", step: SECOND_STEP },
  ],
};

const draftFieldsOf = (set: ExerciseSet): Partial<Draft> => {
  switch (set.kind) {
    case "weight":
      return { kind: set.kind, reps: set.reps, kilograms: set.kilograms };
    case "body":
      return { kind: set.kind, reps: set.reps };
    case "time":
      return { kind: set.kind, ...splitMinutes(set.seconds) };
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
    case "body":
      return bodySet(Math.round(draft.reps ?? 0));
    case "time":
      return timedSet(
        joinMinutes(Math.round(draft.minutes ?? 0), Math.round(draft.seconds ?? 0)),
      );
  }
};

const MISSING_INPUT: Record<SetKind, string> = {
  weight: "Enter reps and weight",
  body: "Enter reps",
  time: "Enter a time",
};

export const missingInputMessage = (kind: SetKind): string => MISSING_INPUT[kind];
