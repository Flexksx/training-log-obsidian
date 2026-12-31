import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import { plannedActivities } from "../../../scheduled-activity/core/index.ts";
import { buildActivityDays } from "../domain/consistency.ts";
import type { Dashboard } from "../domain/dashboard.ts";
import { planRows } from "../domain/plan-week.ts";
import { todayWorkoutOf } from "../domain/today-workout.ts";
import { visitsOf } from "../domain/visit.ts";
import type { DashboardSource } from "./ports.ts";

export const loadDashboard = async (
  source: DashboardSource,
  today: IsoDate,
): Promise<Dashboard> => {
  const { schedules, attendanceNotes } = source.readActivity();
  const planned = plannedActivities(schedules, today.weekStart(), today.weekEnd());
  const workouts = await source.readWorkouts();
  const visits = visitsOf(attendanceNotes, workouts);
  return {
    today,
    visits,
    workouts,
    days: buildActivityDays(visits, today),
    todayWorkout: todayWorkoutOf(workouts, today),
    plan: planRows(planned, attendanceNotes, today),
  };
};
