import type { App } from "obsidian";
import {
  type ActivityDays,
  buildActivityDays,
} from "../../domains/activity/consistency.ts";
import type { PlannedVisit } from "../../domains/activity/schedule.ts";
import type { Skip, Visit } from "../../domains/activity/visit.ts";
import { IsoDate } from "../../domains/shared/iso-date.ts";
import {
  loadWorkoutsNewestFirst,
  type WorkoutNote,
} from "../../workout/obsidian/index.ts";
import { loadActivityLog, loadSchedule } from "../notes.ts";

export type TodayWorkout =
  | { readonly kind: "existing"; readonly notePath: string }
  | { readonly kind: "missing" };

export type Dashboard = {
  today: IsoDate;
  visits: Visit[];
  skips: Skip[];
  workouts: WorkoutNote[];
  days: ActivityDays;
  todayWorkout: TodayWorkout;
  planned: PlannedVisit[];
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
  const { visits, skips } = loadActivityLog(app, activityFolder);
  const workouts = await loadWorkoutsNewestFirst(app, activityFolder);
  return {
    today,
    visits,
    skips,
    workouts,
    days: buildActivityDays(visits, today),
    todayWorkout: todayWorkoutOf(workouts, today),
    planned: loadSchedule(app, activityFolder).plannedVisits(
      today.weekStart(),
      today.weekEnd(),
    ),
  };
};
