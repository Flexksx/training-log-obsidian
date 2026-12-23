import { GYM } from "../../domains/activity/activities.ts";
import type { Visit } from "../../domains/activity/visit.ts";
import type { WorkoutSession } from "../../workout/core/domain/workout.ts";
import type { WorkoutNote } from "../../workout/obsidian/index.ts";
import { formatCount, pluralize } from "../format.ts";

const RECENT_SESSION_COUNT = 6;

export type SessionRow = { visit: Visit; title: string; numbers: string[] };

const sessionTotals = (session: WorkoutSession) => {
  const exercises = session.exercises.filter(exercise => exercise.sets.length > 0);
  const sets = exercises.flatMap(exercise => exercise.sets);
  return {
    exerciseNames: exercises.map(exercise => exercise.key.name),
    setCount: sets.length,
    volumeKilograms: sets.reduce(
      (total, set) =>
        total + (set.kind === "weight" ? set.repCount.value * set.weight.kilograms : 0),
      0,
    ),
  };
};

const describeVisit = (
  visit: Visit,
  workout: WorkoutNote | undefined,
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
  workouts: readonly WorkoutNote[],
): SessionRow[] => {
  const workoutsByPath = new Map(workouts.map(workout => [workout.notePath, workout]));
  return visits
    .toSorted((a, b) => b.date.compare(a.date))
    .slice(0, RECENT_SESSION_COUNT)
    .map(visit => ({
      visit,
      ...describeVisit(visit, workoutsByPath.get(visit.notePath)),
    }));
};
