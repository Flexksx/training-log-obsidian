import {
  type AttendanceChoice,
  logActivityAttended,
  logActivityPlanned,
  logActivitySkipped,
  type PastActivity,
  type TodaysActivity,
} from "../domain/activity.ts";
import type { SaveActivityStatus } from "./ports.ts";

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
