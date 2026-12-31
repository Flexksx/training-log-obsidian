import type { IsoDate } from "../../../domains/shared/iso-date.ts";

declare const activityNameBrand: unique symbol;

export type ActivityName = string & { readonly [activityNameBrand]: true };

export const activityNameKey = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const parseActivityName = (value: unknown): ActivityName | undefined => {
  if (typeof value !== "string") {
    return undefined;
  }
  const name = value.trim();
  return activityNameKey(name) ? (name as ActivityName) : undefined;
};

export type ActivityData = {
  readonly name: ActivityName;
  readonly date: IsoDate;
};

export type PlannedActivity = ActivityData & {
  readonly status: "planned";
};

export type AttendedActivity = ActivityData & {
  readonly status: "attended";
};

export type SkippedActivity = ActivityData & {
  readonly status: "skipped";
};

export type Activity = PlannedActivity | AttendedActivity | SkippedActivity;
export type ActivityAttendanceStatus = Activity["status"];
export type RecordedActivity = AttendedActivity | SkippedActivity;
export type AttendanceChoice = RecordedActivity["status"];

type ActivityByStatus<S extends ActivityAttendanceStatus> = Extract<
  Activity,
  { readonly status: S }
>;

const setStatus = <S extends ActivityAttendanceStatus>(
  activity: Activity,
  status: S,
): ActivityByStatus<S> => {
  return {
    name: activity.name,
    date: activity.date,
    status,
  } as ActivityByStatus<S>;
};

export const logActivityAttended = ({
  activity,
}: PastActivity | TodaysActivity): AttendedActivity => {
  return setStatus(activity, "attended");
};

export const logActivitySkipped = ({
  activity,
}: PastActivity | TodaysActivity): SkippedActivity => {
  return setStatus(activity, "skipped");
};

export const logActivityPlanned = ({ activity }: TodaysActivity): PlannedActivity => {
  return setStatus(activity, "planned");
};

export const activityKey = ({ name, date }: ActivityData): string =>
  `${date.value}:${activityNameKey(name)}`;

export const planActivity = (name: ActivityName, date: IsoDate): PlannedActivity => {
  return { name, date, status: "planned" };
};

const activityDay: unique symbol = Symbol();

type ActivityOn<Day extends "past" | "today" | "future"> = {
  readonly [activityDay]: Day;
  readonly activity: Activity;
  readonly day: Day;
};

export type PastActivity = ActivityOn<"past">;
export type TodaysActivity = ActivityOn<"today">;
export type FutureActivity = ActivityOn<"future">;

export type ActivityForAttendance = PastActivity | TodaysActivity | FutureActivity;

export const activityForAttendance = (
  activity: Activity,
  today: IsoDate,
): ActivityForAttendance => {
  if (activity.date.isBefore(today)) {
    return { activity, day: "past", [activityDay]: "past" };
  }
  if (activity.date.isAfter(today)) {
    return { activity, day: "future", [activityDay]: "future" };
  }
  return { activity, day: "today", [activityDay]: "today" };
};
