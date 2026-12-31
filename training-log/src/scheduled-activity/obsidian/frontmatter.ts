import { IsoDate } from "../../domains/shared/iso-date.ts";
import {
  type Activity,
  activityKey,
  type ActivityName,
  activityNameKey,
  parseActivityName,
  type RecordedActivity,
} from "../core/domain/activity.ts";
import type { Schedule } from "../core/domain/schedule.ts";
import { Weekday } from "../core/domain/weekday.ts";

const SCHEDULE_TYPE = "training-schedule";
const LOG_TYPE_PREFIX = `${SCHEDULE_TYPE}-`;

const tokens = (value: unknown): string[] => {
  const entries = Array.isArray(value) ? value : String(value ?? "").split(/[\s,]+/);
  return entries.map(entry => String(entry).trim().toLowerCase()).filter(Boolean);
};

export const parseWeekdays = (value: unknown): Weekday[] => {
  const weekdays = new Set(tokens(value).map(Weekday.parse));
  return Weekday.ALL.filter(weekday => weekdays.has(weekday));
};

export const scheduleOf = (
  frontmatter: Record<string, unknown>,
): Schedule | undefined => {
  if (frontmatter.type !== SCHEDULE_TYPE) {
    return undefined;
  }
  const activityName = parseActivityName(frontmatter.activity);
  const weekdays = parseWeekdays(frontmatter.weekdays);
  return activityName && weekdays.length ? { activityName, weekdays } : undefined;
};

export const attendanceType = (name: ActivityName): string =>
  `${LOG_TYPE_PREFIX}${activityNameKey(name)}`;

export const activityOfAttendanceType = (type: unknown): ActivityName | undefined => {
  if (typeof type !== "string" || !type.startsWith(LOG_TYPE_PREFIX)) {
    return undefined;
  }
  const label = type
    .slice(LOG_TYPE_PREFIX.length)
    .replaceAll("-", " ")
    .replace(/\b[a-z]/g, initial => initial.toUpperCase());
  const name = parseActivityName(label);
  return name && attendanceType(name) === type ? name : undefined;
};

export type AttendanceNoteState =
  | { readonly kind: "unrelated" }
  | { readonly kind: "missing-date" }
  | { readonly kind: "invalid-status" }
  | { readonly kind: "attendance"; readonly activity: Activity };

export const attendanceNoteOf = (
  frontmatter: Record<string, unknown>,
  basename: string,
): AttendanceNoteState => {
  const name = activityOfAttendanceType(frontmatter.type);
  if (!name) {
    return { kind: "unrelated" };
  }
  const date = IsoDate.firstOf(frontmatter.date, basename);
  if (!date) {
    return { kind: "missing-date" };
  }
  const status =
    String(frontmatter.status ?? "")
      .trim()
      .toLowerCase() || "planned";
  switch (status) {
    case "planned":
    case "attended":
    case "skipped":
      return { kind: "attendance", activity: { name, date, status } };
    default:
      return { kind: "invalid-status" };
  }
};

export const writeAttendanceStatus = (
  frontmatter: Record<string, unknown>,
  basename: string,
  activity: Activity,
): void => {
  const date = IsoDate.firstOf(frontmatter.date, basename);
  if (
    frontmatter.type !== attendanceType(activity.name) ||
    !date?.equals(activity.date)
  ) {
    throw new Error(`This note no longer matches ${activityKey(activity)}.`);
  }
  frontmatter.status = activity.status;
};

export const attendanceNoteText = (attendance: RecordedActivity): string =>
  [
    "---",
    `type: ${attendanceType(attendance.name)}`,
    `date: ${attendance.date.value}`,
    `status: ${attendance.status}`,
    "---",
    "",
  ].join("\n");
