import type { Schedule } from "../../../scheduled-activity/core/index.ts";
import type { AttendanceRecord, WorkoutRecord } from "../domain/records.ts";

export type ActivitySnapshot = {
  readonly schedules: readonly Schedule[];
  readonly attendanceNotes: readonly AttendanceRecord[];
};

export type DashboardSource = {
  readonly readActivity: () => ActivitySnapshot;
  readonly readWorkouts: () => Promise<readonly WorkoutRecord[]>;
};
