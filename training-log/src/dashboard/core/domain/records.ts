import type { Duration } from "../../../domains/shared/duration.ts";
import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import type { RecordedActivity } from "../../../scheduled-activity/core/index.ts";
import type { WorkoutSession } from "../../../workout/core/index.ts";

export type AttendanceRecord = {
  readonly attendance: RecordedActivity;
  readonly notePath: string;
};

export type WorkoutRecord = {
  readonly date: IsoDate;
  readonly notePath: string;
  readonly session: WorkoutSession;
  readonly duration?: Duration;
};
