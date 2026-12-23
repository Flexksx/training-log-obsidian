import type { Activity } from "../../domains/activity/activities.ts";
import type { FieldType, PlannedVisit } from "../../domains/activity/schedule.ts";
import type { Skip, Visit } from "../../domains/activity/visit.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";

export type PlanState = "done" | "skipped" | "due" | "upcoming";

export type PlanRow = {
  date: IsoDate;
  activity: Activity;
  fields: readonly FieldType[];
  recorded: string;
  state: PlanState;
  notePath: string;
};

const keyOf = (date: IsoDate, activityKey: string): string =>
  `${date.value}:${activityKey}`;

const recordedOf = (visit: Visit | undefined, fields: readonly FieldType[]): string =>
  visit?.recordedText(fields) ?? "";

const stateOf = (
  visit: Visit | undefined,
  skip: Skip | undefined,
  date: IsoDate,
  today: IsoDate,
): PlanState => {
  if (visit) {
    return "done";
  }
  if (skip) {
    return "skipped";
  }
  return date.isAfter(today) ? "upcoming" : "due";
};

export const planRows = (
  planned: readonly PlannedVisit[],
  visits: readonly Visit[],
  skips: readonly Skip[],
  today: IsoDate,
): PlanRow[] => {
  const visitsByDay = new Map(
    visits.map(visit => [keyOf(visit.date, visit.activity.key), visit]),
  );
  const skipsByDay = new Map(
    skips.map(skip => [keyOf(skip.date, skip.activity.key), skip]),
  );
  return planned.map(entry => {
    const key = keyOf(entry.date, entry.activity.key);
    const visit = visitsByDay.get(key);
    const skip = skipsByDay.get(key);
    return {
      date: entry.date,
      activity: entry.activity,
      fields: entry.fields,
      recorded: recordedOf(visit, entry.fields),
      state: stateOf(visit, skip, entry.date, today),
      notePath: visit?.notePath ?? skip?.notePath ?? "",
    };
  });
};
