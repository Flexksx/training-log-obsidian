import type { App } from "obsidian";
import {
  type ActivityDays,
  buildActivityDays,
} from "../../domains/activity/consistency.ts";
import {
  type IsoDate,
  toIsoDate,
  weekEnd,
  weekStart,
} from "../../domains/activity/iso-date.ts";
import type { PlannedVisit } from "../../domains/activity/schedule.ts";
import type { Skip, Visit } from "../../domains/activity/visit.ts";
import {
  type ExerciseProgress,
  exerciseProgress,
} from "../../domains/workout/application/progress.ts";
import type { Workout } from "../../domains/workout/application/workout.ts";
import { BUILT_IN_CATALOG } from "../../domains/workout/data/built-in-catalog.ts";
import { loadActivityLog, loadSchedule, loadWorkoutsNewestFirst } from "../notes.ts";

export type Dashboard = {
  today: IsoDate;
  visits: Visit[];
  skips: Skip[];
  workouts: Workout[];
  days: ActivityDays;
  progress: ExerciseProgress[];
  todaysWorkout: Workout | undefined;
  planned: PlannedVisit[];
};

export const loadDashboard = async (
  app: App,
  activityFolder: string,
): Promise<Dashboard> => {
  const today = toIsoDate(new Date());
  const { visits, skips } = loadActivityLog(app, activityFolder);
  const workouts = await loadWorkoutsNewestFirst(app, activityFolder);
  return {
    today,
    visits,
    skips,
    workouts,
    days: buildActivityDays(visits, today),
    progress: exerciseProgress(BUILT_IN_CATALOG, workouts),
    todaysWorkout: workouts.find(workout => workout.date === today),
    planned: loadSchedule(app, activityFolder).plannedVisits(
      weekStart(today),
      weekEnd(today),
    ),
  };
};
