import type { TimedSetDuration } from "../domains/shared/timed-set-duration.ts";
import type { ExerciseSet } from "./core/domain/workout.ts";

const describeDuration = (duration: TimedSetDuration): string => {
  if (!Number.isSafeInteger(duration.totalSeconds)) {
    return `${duration.totalSeconds} s`;
  }
  return [
    duration.minutes > 0 && `${duration.minutes} min`,
    duration.seconds > 0 && `${duration.seconds} s`,
  ]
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
