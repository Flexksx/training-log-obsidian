import type { Activity } from "../activity/activities.ts";
import type { Duration } from "../activity/duration.ts";
import type { IsoDate } from "../activity/iso-date.ts";
import type { Kilocalories } from "../activity/kilocalories.ts";

export type PlannedState = {
  readonly status: "planned";
};

export type AttendedState = {
  readonly status: "attended";
  readonly duration?: Duration;
  readonly kilocalories?: Kilocalories;
};

export type SkippedState = {
  readonly status: "skipped";
};

export type ScheduledTrainingState = PlannedState | AttendedState | SkippedState;

export type ScheduledTrainingSession = {
  readonly kind: "scheduled-training";
  readonly date: IsoDate;
  readonly activity: Activity;
  readonly state: ScheduledTrainingState;
};
