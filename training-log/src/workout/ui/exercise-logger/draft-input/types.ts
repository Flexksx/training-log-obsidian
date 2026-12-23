import type { RepsCount } from "../../../../domains/shared/reps-count.ts";
import type { Weight } from "../../../../domains/shared/weight.ts";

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
