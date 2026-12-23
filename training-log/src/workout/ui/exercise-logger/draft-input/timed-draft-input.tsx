import { withMinutes, withSeconds } from "./draft.ts";
import { MinutesInput } from "./minutes-input.tsx";
import { SecondsInput } from "./seconds-input.tsx";
import type { Draft, TimedDraft } from "./types.ts";

type TimedDraftInputProps = {
  draft: Readonly<TimedDraft>;
  changeDraft: (draft: TimedDraft) => Readonly<Draft>;
};

export const TimedDraftInput = ({ draft, changeDraft }: TimedDraftInputProps) => (
  <>
    <MinutesInput
      value={draft.minutes}
      onChange={minutes => changeDraft(withMinutes(draft, minutes))}
    />
    <SecondsInput
      value={draft.seconds}
      onChange={seconds => changeDraft(withSeconds(draft, seconds))}
    />
  </>
);
