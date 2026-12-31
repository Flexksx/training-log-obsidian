import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import {
  activityKey,
  type ActivityName,
  activityNameKey,
  planActivity,
  type PlannedActivity,
} from "./activity.ts";
import { Weekday } from "./weekday.ts";

export type Schedule = {
  readonly activityName: ActivityName;
  readonly weekdays: readonly Weekday[];
};

export const plannedActivities = (
  schedules: readonly Schedule[],
  from: IsoDate,
  to: IsoDate,
): PlannedActivity[] => {
  const planned = new Map<string, PlannedActivity>();
  for (let date = from; !date.isAfter(to); date = date.addDays(1)) {
    const weekday = Weekday.ofDate(date);
    for (const { activityName: name, weekdays } of schedules) {
      if (!weekdays.some(day => day.equals(weekday))) {
        continue;
      }
      const key = activityKey({ name, date });
      if (!planned.has(key)) {
        planned.set(key, planActivity(name, date));
      }
    }
  }
  return [...planned.values()].sort(
    (left, right) =>
      left.date.compare(right.date) ||
      activityNameKey(left.name).localeCompare(activityNameKey(right.name)),
  );
};
