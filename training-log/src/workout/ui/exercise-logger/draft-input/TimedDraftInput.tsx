import { withMinutes, withSeconds } from "./draft.ts";
import { MinutesInput } from "./MinutesInput.tsx";
import { SecondsInput } from "./SecondsInput.tsx";
import type { TimedDraft } from "./types.ts";

type TimedDraftInputProps = {
  draft: Readonly<TimedDraft>;
  changeDraft: (draft: TimedDraft) => void;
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
