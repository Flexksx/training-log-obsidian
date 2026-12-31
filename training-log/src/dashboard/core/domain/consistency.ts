import { IsoDate } from "../../../domains/shared/iso-date.ts";
import type { Visit } from "./visit.ts";

export type ActivityDays = ReadonlyMap<string, ReadonlyMap<string, string>>;

export const WEEKLY_TARGET = 3;

export const buildActivityDays = (
  visits: readonly Visit[],
  today: IsoDate,
): ActivityDays => {
  const days = new Map<string, Map<string, string>>();
  for (const visit of visits.filter(candidate => !candidate.date.isAfter(today))) {
    days.set(
      visit.date.value,
      (days.get(visit.date.value) ?? new Map()).set(
        visit.activity.key,
        visit.activity.label,
      ),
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
): ReadonlyMap<string, { readonly label: string; readonly count: number }> => {
  const inRange = [...days]
    .filter(([date]) => date >= from.value && date <= to.value)
    .map(([, day]) => day);
  const counts = new Map<string, { label: string; count: number }>();
  for (const day of inRange) {
    for (const [key, label] of day) {
      counts.set(key, { label, count: (counts.get(key)?.count ?? 0) + 1 });
    }
  }
  return counts;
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
): { date: IsoDate; labels: string[] } | undefined => {
  const date = [...days.keys()]
    .filter(day => day <= today.value && days.get(day)?.size)
    .sort()
    .at(-1);
  return date === undefined
    ? undefined
    : { date: IsoDate.of(date), labels: [...(days.get(date)?.values() ?? [])] };
};
