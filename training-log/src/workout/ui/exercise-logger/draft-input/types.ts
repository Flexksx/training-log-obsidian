import type { RepsCount } from "../../../../domains/shared/reps-count.ts";
import type { TimedSetDuration } from "../../../../domains/shared/timed-set-duration.ts";
import type { Weight } from "../../../../domains/shared/weight.ts";

export type WeightDraft = {
  kind: "weight";
  repCount?: RepsCount;
  weight?: Weight;
};

export type BodyweightDraft = {
  kind: "bodyweight";
  repCount?: RepsCount;
};

export type TimedDraft = {
  kind: "timed";
  duration?: TimedSetDuration;
};

export type Draft = WeightDraft | BodyweightDraft | TimedDraft;

export type DraftInputProps<DraftType extends Draft = Draft> = {
  draft: Readonly<DraftType>;
  changeDraft: (draft: Readonly<DraftType>) => Readonly<Draft>;
};
