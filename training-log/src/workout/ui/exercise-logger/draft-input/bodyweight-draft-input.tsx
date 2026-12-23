import { withReps } from "./draft.ts";
import { RepsInput } from "./reps-input.tsx";
import type { BodyweightDraft, Draft } from "./types.ts";

type BodyweightDraftInputProps = {
  draft: Readonly<BodyweightDraft>;
  changeDraft: (draft: BodyweightDraft) => Readonly<Draft>;
};

export const BodyweightDraftInput = ({
  draft,
  changeDraft,
}: BodyweightDraftInputProps) => (
  <RepsInput
    value={draft.repCount}
    onChange={repCount => changeDraft(withReps(draft, repCount))}
  />
);
