import { Stepper } from "../../../../design-system/Stepper.tsx";
import { withMinutes, withSeconds } from "./draft.ts";
import type { Draft, TimedDraft } from "./types.ts";

const MINUTE_STEP = 1;
const SECOND_STEP = 5;

type TimedDraftInputProps = {
  draft: Readonly<TimedDraft>;
  changeDraft: (draft: TimedDraft) => Readonly<Draft>;
};

export const TimedDraftInput = ({ draft, changeDraft }: TimedDraftInputProps) => (
  <>
    <Stepper
      label="Min"
      step={MINUTE_STEP}
      value={draft.duration?.minutes ?? null}
      onChange={minutes => changeDraft(withMinutes(draft, minutes))}
    />
    <Stepper
      label="Sec"
      step={SECOND_STEP}
      value={draft.duration?.seconds ?? null}
      onChange={seconds => changeDraft(withSeconds(draft, seconds))}
    />
  </>
);
