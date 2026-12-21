import { type ActivityDays, buildActivityDays } from "activity/consistency";
import { type IsoDate, toIsoDate, weekEnd, weekStart } from "activity/iso-date";
import type { PlannedVisit } from "activity/schedule";
import type { Skip, Visit } from "activity/visit";
import type { App } from "obsidian";
import { type ExerciseProgress, exerciseProgress } from "workout/application/progress";
import type { Workout } from "workout/application/workout";
import { BUILT_IN_CATALOG } from "workout/data/built-in-catalog";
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

export const loadDashboard = async (app: App, activityFolder: string): Promise<Dashboard> => {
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
    planned: loadSchedule(app, activityFolder).plannedVisits(weekStart(today), weekEnd(today)),
  };
};
