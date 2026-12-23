import { IsoDate } from "../shared/iso-date.ts";
import { ACTIVITIES, type ActivityKey } from "./activities.ts";
import type { Visit } from "./visit.ts";

export type ActivityDays = ReadonlyMap<string, ReadonlySet<ActivityKey>>;

export const WEEKLY_TARGET = 3;

export const buildActivityDays = (
  visits: readonly Visit[],
  today: IsoDate,
): ActivityDays => {
  const days = new Map<string, Set<ActivityKey>>();
  for (const visit of visits.filter(candidate => !candidate.date.isAfter(today))) {
    days.set(
      visit.date.value,
      (days.get(visit.date.value) ?? new Set()).add(visit.activity.key),
    );
  }
  return days;
};

export const countActivities = (
  days: ActivityDays,
  from: IsoDate,
  to: IsoDate,
): number => {
  let count = 0;
  for (let date = from; !date.isAfter(to); date = date.addDays(1)) {
    count += days.get(date.value)?.size ?? 0;
  }
  return count;
};

export const countByActivity = (
  days: ActivityDays,
  from: IsoDate,
  to: IsoDate,
): Record<ActivityKey, number> => {
  const inRange = [...days]
    .filter(([date]) => date >= from.value && date <= to.value)
    .map(([, day]) => day);
  return Object.fromEntries(
    ACTIVITIES.map(activity => [
      activity.key,
      inRange.filter(day => day.has(activity.key)).length,
    ]),
  ) as Record<ActivityKey, number>;
};

export const weekStreaks = (
  days: ActivityDays,
  today: IsoDate,
): { current: number; best: number } => {
  const thisWeek = today.weekStart();
  const first = [...days.keys()].sort()[0];
  if (!first) {
    return { current: 0, best: 0 };
  }
  const hits: boolean[] = [];
  for (
    let week = IsoDate.of(first).weekStart();
    week.isBefore(thisWeek);
    week = week.addWeeks(1)
  ) {
    hits.push(countActivities(days, week, week.weekEnd()) >= WEEKLY_TARGET);
  }
  let current = 0;
  for (let index = hits.length - 1; index >= 0 && hits[index]; index--) {
    current++;
  }
  if (countActivities(days, thisWeek, today) >= WEEKLY_TARGET) {
    current++;
  }
  let best = 0;
  let run = 0;
  hits.forEach(hit => {
    run = hit ? run + 1 : 0;
    best = Math.max(best, run);
  });
  return { current, best: Math.max(best, current) };
};

export const lastActivity = (
  days: ActivityDays,
  today: IsoDate,
): { date: IsoDate; activities: ActivityKey[] } | undefined => {
  const date = [...days.keys()]
    .filter(day => day <= today.value && days.get(day)?.size)
    .sort()
    .at(-1);
  return date === undefined
    ? undefined
    : { date: IsoDate.of(date), activities: [...(days.get(date) ?? [])] };
};
