import { GYM } from "../../domains/activity/activities.ts";
import type { Visit } from "../../domains/activity/visit.ts";
import {
  sessionTotals,
  type Workout,
} from "../../domains/workout/application/workout.ts";
import { formatCount, pluralize } from "../format.ts";

const RECENT_SESSION_COUNT = 6;

export type SessionRow = { visit: Visit; title: string; numbers: string[] };

const describeVisit = (
  visit: Visit,
  workout: Workout | undefined,
): { title: string; numbers: string[] } => {
  const watch = [
    visit.duration?.format() ?? "",
    visit.kilocalories?.format() ?? "",
  ].filter(Boolean);
  if (visit.activity.key !== GYM.key) {
    return { title: visit.activity.label, numbers: watch };
  }
  const totals = workout ? sessionTotals(workout.session) : undefined;
  if (!totals?.exerciseNames.length) {
    return { title: "Gym · no sets logged", numbers: watch };
  }
  return {
    title: totals.exerciseNames.join(", "),
    numbers: [
      ...watch,
      pluralize(totals.exerciseNames.length, "exercise"),
      `${totals.setCount} sets`,
      `${formatCount(totals.volumeKilograms)} kg`,
    ],
  };
};

export const recentSessionRows = (
  visits: readonly Visit[],
  workouts: readonly Workout[],
): SessionRow[] => {
  const workoutsByPath = new Map(workouts.map(workout => [workout.notePath, workout]));
  return visits
    .toSorted((a, b) => b.date.localeCompare(a.date))
    .slice(0, RECENT_SESSION_COUNT)
    .map(visit => ({
      visit,
      ...describeVisit(visit, workoutsByPath.get(visit.notePath)),
    }));
};
