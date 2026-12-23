import type { RepsCount } from "../../../../domains/shared/reps-count.ts";
import type { TimedSetDuration } from "../../../../domains/shared/timed-set-duration.ts";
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
  duration: TimedSetDuration | undefined;
};

export type Draft = WeightDraft | BodyweightDraft | TimedDraft;
