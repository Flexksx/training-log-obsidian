import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import {
  type Activity,
  type ActivityAttendanceStatus,
  type AttendanceChoice,
  activityForAttendance,
  logActivityAttended,
  logActivityPlanned,
  logActivitySkipped,
  type PastActivity,
  type TodaysActivity,
} from "../domain/activity.ts";
import type { SaveActivityStatus } from "./ports.ts";

export type AttendanceChange =
  | { readonly kind: "saved" }
  | { readonly kind: "rejected"; readonly reason: string };

const NOT_TODAY = "Only today's sessions can return to planned.";
const NOT_DUE = "This session is not due yet.";

export const logAttendance = (
  activity: PastActivity | TodaysActivity,
  choice: AttendanceChoice,
  save: SaveActivityStatus,
): Promise<void> => {
  const attendance =
    choice === "attended"
      ? logActivityAttended(activity)
      : logActivitySkipped(activity);
  return save(attendance);
};

export const returnToPlanned = (
  activity: TodaysActivity,
  save: SaveActivityStatus,
): Promise<void> => save(logActivityPlanned(activity));

export const changeAttendance = async (
  activity: Activity,
  status: ActivityAttendanceStatus,
  save: SaveActivityStatus,
  today: IsoDate,
): Promise<AttendanceChange> => {
  const session = activityForAttendance(activity, today);
  if (status === "planned") {
    if (session.day !== "today") {
      return { kind: "rejected", reason: NOT_TODAY };
    }
    await returnToPlanned(session, save);
    return { kind: "saved" };
  }
  if (session.day === "future") {
    return { kind: "rejected", reason: NOT_DUE };
  }
  await logAttendance(session, status, save);
  return { kind: "saved" };
};
