import { formatClock } from "../../domains/workout/adapter/set-format.ts";
import type { ExerciseSet } from "../../domains/workout/domain/workout.ts";
import { pluralize } from "../format.ts";

const bestOfKind = (sets: readonly ExerciseSet[], last: ExerciseSet): string => {
  switch (last.kind) {
    case "timed":
      return `best ${formatClock(
        Math.max(
          ...sets.flatMap(set => (set.kind === "timed" ? [set.duration.seconds] : [])),
        ),
      )}`;
    case "bodyweight":
      return `top ${Math.max(
        ...sets.flatMap(set => (set.kind === "bodyweight" ? [set.repCount.value] : [])),
      )} reps`;
    case "weight":
      return `top ${Math.max(
        ...sets.flatMap(set => (set.kind === "weight" ? [set.weight.kilograms] : [])),
      )} kg`;
  }
};

export const summarizeSets = (sets: readonly ExerciseSet[]): string => {
  const last = sets.at(-1);
  return last
    ? `${pluralize(sets.length, "set")} · ${bestOfKind(sets, last)}`
    : "No sets yet";
};
