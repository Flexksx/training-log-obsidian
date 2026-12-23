import { Duration, joinMinutes } from "../../domains/shared/duration.ts";
import { RepsCount } from "../../domains/shared/reps-count.ts";
import { Weight } from "../../domains/shared/weight.ts";
import type { BodyweightSet, ExerciseSet, TimedSet } from "../core/domain/workout.ts";
import { describeSet } from "../set-description.ts";

const WEIGHT_SET =
  /^- +(\d+(?:\.\d+)?(?:e\+\d+)?) *(?:reps?)? *[x×] *(\d+(?:\.\d+)?(?:e[+-]?\d+)?) *(kg|lbs)$/i;
const LEGACY_WEIGHT_SET = /^- *(\d+) *reps? *[x×]? *(\d+(?:\.\d+)?) *(kg)$/i;
const BODY_SET = /^- *(\d+(?:\.\d+)?(?:e\+\d+)?) *reps?$/i;
const TIME_SET = /^- *(?:(\d+) *min)? *(?:(\d+(?:\.\d+)?(?:e[+-]?\d+)?) *s(?:ec)?)?$/i;

const bodyweightSet = (reps: string | undefined): BodyweightSet | undefined => {
  const repCount = RepsCount.parse(reps);
  return repCount === undefined ? undefined : { kind: "bodyweight", repCount };
};

const timedSet = (
  minutes: string | undefined,
  seconds: string | undefined,
): TimedSet | undefined => {
  if (minutes === undefined && seconds === undefined) {
    return undefined;
  }
  const duration = Duration.fromSeconds(
    joinMinutes(Number(minutes ?? 0), Number(seconds ?? 0)),
  );
  return duration === undefined ? undefined : { kind: "timed", duration };
};

export const serializeSet = (set: ExerciseSet): string => `- ${describeSet(set)}`;

export const deserializeSet = (line: string): ExerciseSet | undefined => {
  const bullet = line.trimEnd();
  const bodyMatch = bullet.match(BODY_SET);
  if (bodyMatch) {
    return bodyweightSet(bodyMatch[1]);
  }
  const weightMatch = bullet.match(WEIGHT_SET) ?? bullet.match(LEGACY_WEIGHT_SET);
  if (weightMatch) {
    const repCount = RepsCount.parse(weightMatch[1]);
    const unit = weightMatch[3]?.toLowerCase() === "lbs" ? "lbs" : "kg";
    const weight = Weight.parse(weightMatch[2], unit);
    return repCount && weight ? { kind: "weight", repCount, weight } : undefined;
  }
  const timeMatch = bullet.match(TIME_SET);
  return timeMatch ? timedSet(timeMatch[1], timeMatch[2]) : undefined;
};
