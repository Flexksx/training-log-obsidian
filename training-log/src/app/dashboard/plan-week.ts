import type { IsoDate } from "../../domains/shared/iso-date.ts";
import {
  activityForAttendance,
  activityKey,
  type AttendanceChoice,
  type FutureActivity,
  type PastActivity,
  type PlannedActivity,
  type TodaysActivity,
} from "../../scheduled-activity/core/index.ts";
import type { AttendanceNote } from "../../scheduled-activity/obsidian/index.ts";

export type PlanRow =
  | (FutureActivity & { readonly state: "upcoming" })
  | ((PastActivity | TodaysActivity) &
      (
        | { readonly state: AttendanceChoice; readonly notePath: string }
        | { readonly state: "due" }
      ));

const planRowOf = (
  planned: PlannedActivity,
  note: AttendanceNote | undefined,
  today: IsoDate,
): PlanRow => {
  const activity = note ? { ...note.attendance, name: planned.name } : planned;
  const current = activityForAttendance(activity, today);
  if (current.day === "future") {
    return { ...current, state: "upcoming" };
  }
  if (!note) {
    return { ...current, state: "due" };
  }
  return { ...current, state: note.attendance.status, notePath: note.notePath };
};

export const planRows = (
  planned: readonly PlannedActivity[],
  notes: readonly AttendanceNote[],
  today: IsoDate,
): PlanRow[] => {
  const byActivity = new Map(notes.map(note => [activityKey(note.attendance), note]));
  return planned.map(activity =>
    planRowOf(activity, byActivity.get(activityKey(activity)), today),
  );
};
