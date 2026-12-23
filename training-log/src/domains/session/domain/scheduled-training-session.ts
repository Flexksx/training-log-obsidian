import type { Activity } from "../../activity/activities.ts";
import type { Kilocalories } from "../../activity/kilocalories.ts";
import type { Duration } from "../../shared/duration.ts";
import type { IsoDate } from "../../shared/iso-date.ts";

export type ScheduledSessionData = {
  readonly kind: "scheduled-training";
  readonly date: IsoDate;
  readonly activity: Activity;
};

export type PlannedSession = ScheduledSessionData & {
  readonly status: "planned";
};

export type AttendedSession = ScheduledSessionData & {
  readonly status: "attended";
  readonly duration?: Duration;
  readonly kilocalories?: Kilocalories;
};

export type SkippedSession = ScheduledSessionData & {
  readonly status: "skipped";
};

export type ScheduledTrainingSession =
  PlannedSession | AttendedSession | SkippedSession;

export type AttendanceFields = {
  readonly duration?: Duration;
  readonly kilocalories?: Kilocalories;
};

const scheduledSessionData = (
  session: ScheduledTrainingSession,
): ScheduledSessionData => ({
  kind: session.kind,
  date: session.date,
  activity: session.activity,
});

export const plan = (date: IsoDate, activity: Activity): PlannedSession => ({
  kind: "scheduled-training",
  date,
  activity,
  status: "planned",
});

export const attend = (
  session: PlannedSession | SkippedSession,
  fields: AttendanceFields = {},
): AttendedSession => ({
  ...scheduledSessionData(session),
  status: "attended",
  ...fields,
});

export const editAttendance = (
  session: AttendedSession,
  fields: AttendanceFields,
): AttendedSession => ({
  ...session,
  ...fields,
});

export const skip = (session: PlannedSession | AttendedSession): SkippedSession => ({
  ...scheduledSessionData(session),
  status: "skipped",
});

export const replan = (session: AttendedSession | SkippedSession): PlannedSession => ({
  ...scheduledSessionData(session),
  status: "planned",
});
