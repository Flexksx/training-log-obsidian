import { type Duration, splitMinutes } from "../domains/shared/duration.ts";
import type { ExerciseSet } from "./core/domain/workout.ts";

const describeDuration = (duration: Duration): string => {
  if (!Number.isSafeInteger(duration.seconds)) {
    return `${duration.seconds} s`;
  }
  const { minutes, seconds } = splitMinutes(duration.seconds);
  return [minutes > 0 && `${minutes} min`, seconds > 0 && `${seconds} s`]
    .filter(Boolean)
    .join(" ");
};

export const describeSet = (set: ExerciseSet): string => {
  switch (set.kind) {
    case "weight":
      return `${set.repCount.value} reps x ${set.weight.amount} ${set.weight.unit}`;
    case "bodyweight":
      return `${set.repCount.value} reps`;
    case "timed":
      return describeDuration(set.duration);
  }
};
