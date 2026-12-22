import { addDays, type IsoDate } from "../shared/iso-date.ts";
import type { Activity } from "./activities.ts";
import { Weekday } from "./weekday.ts";

export const SCHEDULE_NOTE_TYPE = "training-schedule";

export const FIELD_TYPES = ["duration", "kcal"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export type PlannedVisit = {
  date: IsoDate;
  activity: Activity;
  fields: readonly FieldType[];
};

const SEPARATORS = /[\s,]+/;

const tokensOf = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : String(value ?? "").split(SEPARATORS);

const normalize = (token: unknown): string =>
  String(token ?? "")
    .trim()
    .toLowerCase();

const tokens = (value: unknown): string[] =>
  tokensOf(value).map(normalize).filter(Boolean);

export const parseWeekdays = (value: unknown): Weekday[] => {
  const weekdays = new Set(tokens(value).map(token => Weekday.parse(token)));
  return Weekday.ALL.filter(weekday => weekdays.has(weekday));
};

export const parseFields = (value: unknown): FieldType[] => {
  const names = tokens(value);
  return FIELD_TYPES.filter(field => names.includes(field));
};

export class ScheduleEntry {
  readonly activity: Activity;
  readonly weekdays: readonly Weekday[];
  readonly fields: readonly FieldType[];

  private constructor(
    activity: Activity,
    weekdays: readonly Weekday[],
    fields: readonly FieldType[],
  ) {
    this.activity = activity;
    this.weekdays = weekdays;
    this.fields = fields;
  }

  static of(
    activity: Activity,
    weekdays: readonly Weekday[],
    fields: readonly FieldType[],
  ): ScheduleEntry | undefined {
    return weekdays.length ? new ScheduleEntry(activity, weekdays, fields) : undefined;
  }

  occursOn(date: IsoDate): boolean {
    const weekday = Weekday.ofDate(date);
    return this.weekdays.some(entry => entry.equals(weekday));
  }
}

export class Schedule {
  readonly entries: readonly ScheduleEntry[];

  private constructor(entries: readonly ScheduleEntry[]) {
    this.entries = entries;
  }

  static of(entries: readonly ScheduleEntry[]): Schedule {
    return new Schedule(entries);
  }

  plannedVisits(from: IsoDate, to: IsoDate): PlannedVisit[] {
    const visits = new Map<string, PlannedVisit>();
    for (let date = from; date <= to; date = addDays(date, 1)) {
      for (const entry of this.entries) {
        if (!entry.occursOn(date)) {
          continue;
        }
        visits.set(`${date}:${entry.activity.key}`, {
          date,
          activity: entry.activity,
          fields: entry.fields,
        });
      }
    }
    return [...visits.values()].sort(
      (left, right) =>
        left.date.localeCompare(right.date) ||
        left.activity.key.localeCompare(right.activity.key),
    );
  }
}
