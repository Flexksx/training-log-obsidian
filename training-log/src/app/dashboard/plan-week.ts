import type { Activity } from "../../domains/activity/activities.ts";
import type { FieldType, PlannedVisit } from "../../domains/activity/schedule.ts";
import type { Skip, Visit } from "../../domains/activity/visit.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";

type PlanRowBase = {
  readonly date: IsoDate;
  readonly activity: Activity;
};

export type PlanRow =
  | (PlanRowBase & {
      readonly state: "done";
      readonly notePath: string;
      readonly recorded: string;
    })
  | (PlanRowBase & { readonly state: "skipped"; readonly notePath: string })
  | (PlanRowBase & {
      readonly state: "due";
      readonly fields: readonly FieldType[];
    })
  | (PlanRowBase & {
      readonly state: "upcoming";
      readonly fields: readonly FieldType[];
    });

const keyOf = (date: IsoDate, activityKey: string): string =>
  `${date.value}:${activityKey}`;

const unansweredState = (date: IsoDate, today: IsoDate): "due" | "upcoming" =>
  date.isAfter(today) ? "upcoming" : "due";

const planRowOf = (
  entry: PlannedVisit,
  visit: Visit | undefined,
  skip: Skip | undefined,
  today: IsoDate,
): PlanRow => {
  const base = {
    date: entry.date,
    activity: entry.activity,
  };
  if (visit !== undefined) {
    return {
      ...base,
      state: "done",
      notePath: visit.notePath,
      recorded: visit.recordedText(entry.fields),
    };
  }
  if (skip !== undefined) {
    return { ...base, state: "skipped", notePath: skip.notePath };
  }
  return {
    ...base,
    state: unansweredState(entry.date, today),
    fields: entry.fields,
  };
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
    return planRowOf(entry, visitsByDay.get(key), skipsByDay.get(key), today);
  });
};
