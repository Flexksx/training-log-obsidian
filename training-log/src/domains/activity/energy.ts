import { Duration } from "../shared/duration.ts";
import type { IsoDate } from "../shared/iso-date.ts";
import { ACTIVITIES, type ActivityKey } from "./activities.ts";
import { Kilocalories } from "./kilocalories.ts";
import type { Visit } from "./visit.ts";

export type WeekEnergy = {
  weekStart: IsoDate;
  durations: Record<ActivityKey, Duration>;
  kilocalories: Kilocalories;
  untimedVisits: number;
};

export const weeklyEnergy = (
  visits: readonly Visit[],
  today: IsoDate,
  weekCount: number,
): WeekEnergy[] => {
  const firstTimed = visits
    .filter(visit => visit.duration && !visit.date.isAfter(today))
    .map(visit => visit.date)
    .sort((left, right) => left.compare(right))[0];
  if (!firstTimed) {
    return [];
  }
  const weeks: WeekEnergy[] = [];
  const thisWeek = today.weekStart();
  for (
    let week = firstTimed.weekStart();
    !week.isAfter(thisWeek);
    week = week.addWeeks(1)
  ) {
    const inWeek = visits.filter(visit => visit.date.weekStart().equals(week));
    weeks.push({
      weekStart: week,
      durations: Object.fromEntries(
        ACTIVITIES.map(activity => [
          activity.key,
          Duration.total(
            inWeek
              .filter(visit => visit.activity.key === activity.key)
              .map(visit => visit.duration),
          ),
        ]),
      ) as Record<ActivityKey, Duration>,
      kilocalories: Kilocalories.total(inWeek.map(visit => visit.kilocalories)),
      untimedVisits: inWeek.filter(visit => !visit.duration).length,
    });
  }
  return weeks.slice(-weekCount);
};

export const totalDuration = (week: WeekEnergy): Duration =>
  Duration.total(ACTIVITIES.map(activity => week.durations[activity.key]));
