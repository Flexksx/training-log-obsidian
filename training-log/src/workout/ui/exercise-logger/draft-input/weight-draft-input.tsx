import { withReps, withWeight } from "./draft.ts";
import { RepsInput } from "./reps-input.tsx";
import type { WeightDraft } from "./types.ts";
import { WeightInput } from "./weight-input.tsx";

type WeightDraftInputProps = {
  draft: Readonly<WeightDraft>;
  changeDraft: (draft: WeightDraft) => void;
};

export const WeightDraftInput = ({ draft, changeDraft }: WeightDraftInputProps) => (
  <>
    <RepsInput
      value={draft.repCount}
      onChange={repCount => changeDraft(withReps(draft, repCount))}
    />
    <WeightInput
      value={draft.weight}
      onChange={weight => changeDraft(withWeight(draft, weight))}
    />
  </>
);
