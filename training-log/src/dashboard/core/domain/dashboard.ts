import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import type { ActivityDays } from "./consistency.ts";
import type { PlanRow } from "./plan-week.ts";
import type { WorkoutRecord } from "./records.ts";
import type { TodayWorkout } from "./today-workout.ts";
import type { Visit } from "./visit.ts";

export type Dashboard = {
  readonly today: IsoDate;
  readonly visits: readonly Visit[];
  readonly workouts: readonly WorkoutRecord[];
  readonly days: ActivityDays;
  readonly todayWorkout: TodayWorkout;
  readonly plan: readonly PlanRow[];
};
