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
      value={draft.duration?.minutes ?? null}
      onChange={minutes => changeDraft(withMinutes(draft, minutes))}
    />
    <SecondsInput
      value={draft.duration?.seconds ?? null}
      onChange={seconds => changeDraft(withSeconds(draft, seconds))}
    />
  </>
);
