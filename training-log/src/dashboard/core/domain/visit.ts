import type { Duration } from "../../../domains/shared/duration.ts";
import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import { activityNameKey } from "../../../scheduled-activity/core/index.ts";
import type { AttendanceRecord, WorkoutRecord } from "./records.ts";

export const GYM = { key: "gym", label: "Gym" } as const;

export type Visit = {
  readonly date: IsoDate;
  readonly activity: { readonly key: string; readonly label: string };
  readonly notePath: string;
  readonly duration?: Duration;
};

const attendanceVisit = (record: AttendanceRecord): Visit[] =>
  record.attendance.status === "attended"
    ? [
        {
          date: record.attendance.date,
          activity: {
            key: activityNameKey(record.attendance.name),
            label: record.attendance.name,
          },
          notePath: record.notePath,
        },
      ]
    : [];

export const visitsOf = (
  attendanceNotes: readonly AttendanceRecord[],
  workouts: readonly WorkoutRecord[],
): Visit[] => {
  const workoutDates = new Set(workouts.map(workout => workout.date.value));
  const workoutVisits = workouts.map((workout): Visit => ({
    date: workout.date,
    activity: GYM,
    notePath: workout.notePath,
    duration: workout.duration,
  }));
  const attended = attendanceNotes.flatMap(attendanceVisit);
  return [
    ...workoutVisits,
    ...attended.filter(
      visit => visit.activity.key !== GYM.key || !workoutDates.has(visit.date.value),
    ),
  ];
};
