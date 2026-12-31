import type { App } from "obsidian";
import { IsoDate } from "../../domains/shared/iso-date.ts";
import {
  activityNameKey,
  plannedActivities,
} from "../../scheduled-activity/core/index.ts";
import {
  type AttendanceNote,
  loadScheduledActivity,
} from "../../scheduled-activity/obsidian/index.ts";
import {
  loadWorkoutsNewestFirst,
  type WorkoutNote,
} from "../../workout/obsidian/index.ts";
import { type ActivityDays, buildActivityDays } from "./consistency.ts";
import { type PlanRow, planRows } from "./plan-week.ts";
import { GYM, type Visit } from "./visit.ts";

export type TodayWorkout =
  | { readonly kind: "existing"; readonly notePath: string }
  | { readonly kind: "missing" };

export type Dashboard = {
  today: IsoDate;
  visits: Visit[];
  workouts: WorkoutNote[];
  days: ActivityDays;
  todayWorkout: TodayWorkout;
  plan: PlanRow[];
};

const todayWorkoutOf = (
  workouts: readonly WorkoutNote[],
  today: IsoDate,
): TodayWorkout => {
  const workout = workouts.find(candidate => candidate.date.equals(today));
  return workout === undefined
    ? { kind: "missing" }
    : { kind: "existing", notePath: workout.notePath };
};

export const loadDashboard = async (
  app: App,
  activityFolder: string,
): Promise<Dashboard> => {
  const today = IsoDate.today();
  const { schedules, attendanceNotes } = loadScheduledActivity(app, activityFolder);
  const planned = plannedActivities(schedules, today.weekStart(), today.weekEnd());
  const workouts = await loadWorkoutsNewestFirst(app, activityFolder);
  const visits = activityVisits(attendanceNotes, workouts);
  return {
    today,
    visits,
    workouts,
    days: buildActivityDays(visits, today),
    todayWorkout: todayWorkoutOf(workouts, today),
    plan: planRows(planned, attendanceNotes, today),
  };
};

const activityVisits = (
  notes: readonly AttendanceNote[],
  workouts: readonly WorkoutNote[],
): Visit[] => {
  const attended = notes.flatMap(({ attendance, notePath }): Visit[] =>
    attendance.status === "attended"
      ? [
          {
            activity: { key: activityNameKey(attendance.name), label: attendance.name },
            date: attendance.date,
            notePath,
          },
        ]
      : [],
  );
  const workoutDates = new Set(workouts.map(workout => workout.date.value));
  const workoutVisits = workouts.map((workout): Visit => ({
    date: workout.date,
    activity: GYM,
    notePath: workout.notePath,
    duration: workout.duration,
  }));
  return [
    ...workoutVisits,
    ...attended.filter(
      visit => visit.activity.key !== GYM.key || !workoutDates.has(visit.date.value),
    ),
  ];
};
