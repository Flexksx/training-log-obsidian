import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import type { WorkoutRecord } from "./records.ts";

export type TodayWorkout =
  | { readonly kind: "existing"; readonly notePath: string }
  | { readonly kind: "missing" };

export const todayWorkoutOf = (
  workouts: readonly WorkoutRecord[],
  today: IsoDate,
): TodayWorkout => {
  const workout = workouts.find(candidate => candidate.date.equals(today));
  return workout === undefined
    ? { kind: "missing" }
    : { kind: "existing", notePath: workout.notePath };
};
