import { splitMinutes } from "../../../domains/shared/duration.ts";
import type { ExerciseSet } from "../../core/domain/workout.ts";

const formatClock = (totalSeconds: number): string => {
  const { minutes, seconds } = splitMinutes(totalSeconds);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const bestOfKind = (sets: readonly ExerciseSet[], last: ExerciseSet): string => {
  switch (last.kind) {
    case "timed":
      return `best ${formatClock(
        Math.max(
          ...sets.flatMap(set =>
            set.kind === "timed" ? [set.duration.totalSeconds] : [],
          ),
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
    ? `${sets.length} ${sets.length === 1 ? "set" : "sets"} · ${bestOfKind(sets, last)}`
    : "No sets yet";
};
