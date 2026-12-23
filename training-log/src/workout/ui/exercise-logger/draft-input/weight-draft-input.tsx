import { Stepper } from "../../../../design-system/Stepper.tsx";
import { Weight } from "../../../../domains/shared/weight.ts";
import { withReps, withWeight } from "./draft.ts";
import { RepsInput } from "./reps-input.tsx";
import type { Draft, WeightDraft } from "./types.ts";

const KILOGRAM_STEP = 2.5;
const KILOGRAM_UNIT = "kg";

type WeightDraftInputProps = {
  draft: Readonly<WeightDraft>;
  changeDraft: (draft: WeightDraft) => Readonly<Draft>;
};

export const WeightDraftInput = ({ draft, changeDraft }: WeightDraftInputProps) => (
  <>
    <RepsInput
      value={draft.repCount}
      onChange={repCount => changeDraft(withReps(draft, repCount))}
    />
    <Stepper
      label="Weight (kg)"
      step={KILOGRAM_STEP}
      value={draft.weight?.amount ?? null}
      onChange={value =>
        changeDraft(withWeight(draft, Weight.parse(value, KILOGRAM_UNIT)))
      }
    />
  </>
);
