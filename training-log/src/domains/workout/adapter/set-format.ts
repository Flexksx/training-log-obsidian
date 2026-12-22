import { Duration } from "../../shared/duration.ts";
import { RepsCount } from "../../shared/reps-count.ts";
import { Weight } from "../../shared/weight.ts";
import type { ExerciseSet } from "../domain/workout.ts";

const SECONDS_PER_MINUTE = 60;
const WEIGHT_SET = /^- *(\d+) *reps? *[xX×]? *(\d+(?:\.\d+)?) *kg/i;
const BODY_SET = /^- *(\d+) *reps? *$/i;
const TIME_SET = /^- *(?:(\d+) *min)? *(?:(\d+) *s(?:ec)?)? *$/i;

const weightSet = (
  reps: string | undefined,
  kilograms: string | undefined,
): ExerciseSet | undefined => {
  const repCount = RepsCount.parse(reps);
  if (repCount === undefined) {
    return undefined;
  }
  const weight = Weight.parse(kilograms);
  return weight === undefined
    ? { kind: "bodyweight", repCount }
    : { kind: "weight", repCount, weight };
};

const bodyweightSet = (reps: string | undefined): ExerciseSet | undefined => {
  const repCount = RepsCount.parse(reps);
  return repCount === undefined ? undefined : { kind: "bodyweight", repCount };
};

const timedSet = (
  minutes: string | undefined,
  seconds: string | undefined,
): ExerciseSet | undefined => {
  if (minutes === undefined && seconds === undefined) {
    return undefined;
  }
  const duration = Duration.parse(`${minutes ?? 0} min ${seconds ?? 0} s`);
  return duration === undefined ? undefined : { kind: "timed", duration };
};

export const parseSet = (line: string): ExerciseSet | undefined => {
  const weightMatch = line.match(WEIGHT_SET);
  if (weightMatch) {
    return weightSet(weightMatch[1], weightMatch[2]);
  }
  const bodyMatch = line.match(BODY_SET);
  if (bodyMatch) {
    return bodyweightSet(bodyMatch[1]);
  }
  const timeMatch = line.match(TIME_SET);
  return timeMatch ? timedSet(timeMatch[1], timeMatch[2]) : undefined;
};

export const splitMinutes = (totalSeconds: number) => ({
  minutes: Math.floor(totalSeconds / SECONDS_PER_MINUTE),
  seconds: totalSeconds % SECONDS_PER_MINUTE,
});

export const joinMinutes = (minutes: number, seconds: number): number =>
  minutes * SECONDS_PER_MINUTE + seconds;

export const formatClock = (totalSeconds: number): string => {
  const { minutes, seconds } = splitMinutes(totalSeconds);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

const formatDuration = (duration: Duration): string => {
  const { minutes, seconds } = splitMinutes(duration.seconds);
  return [minutes > 0 && `${minutes} min`, seconds > 0 && `${seconds} s`]
    .filter(Boolean)
    .join(" ");
};

export const formatSet = (set: ExerciseSet): string => {
  switch (set.kind) {
    case "weight":
      return `${set.repCount.value} reps × ${set.weight.kilograms} kg`;
    case "bodyweight":
      return `${set.repCount.value} reps`;
    case "timed":
      return formatDuration(set.duration);
  }
};

export const formatTopSet = (set: ExerciseSet): string => {
  switch (set.kind) {
    case "weight":
      return `${set.repCount.value} × ${set.weight.kilograms} kg`;
    case "bodyweight":
      return `${set.repCount.value} reps`;
    case "timed":
      return formatClock(set.duration.seconds);
  }
};

export const formatShortSet = (set: ExerciseSet): string => {
  switch (set.kind) {
    case "weight":
      return `${set.repCount.value}×${set.weight.kilograms}`;
    case "bodyweight":
      return `${set.repCount.value}×BW`;
    case "timed":
      return formatClock(set.duration.seconds);
  }
};
