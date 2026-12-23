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

export type Dashboard = {
  today: IsoDate;
  visits: Visit[];
  skips: Skip[];
  workouts: WorkoutNote[];
  days: ActivityDays;
  todaysWorkout: WorkoutNote | undefined;
  planned: PlannedVisit[];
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
    todaysWorkout: workouts.find(workout => workout.date.equals(today)),
    planned: loadSchedule(app, activityFolder).plannedVisits(
      today.weekStart(),
      today.weekEnd(),
    ),
  };
};
