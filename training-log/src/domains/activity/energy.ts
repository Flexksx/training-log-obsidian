import { Duration } from "../shared/duration.ts";
import { addWeeks, type IsoDate, weekStart } from "../shared/iso-date.ts";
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
    .filter(visit => visit.duration && visit.date <= today)
    .map(visit => visit.date)
    .sort()[0];
  if (!firstTimed) {
    return [];
  }
  const weeks: WeekEnergy[] = [];
  for (
    let week = weekStart(firstTimed);
    week <= weekStart(today);
    week = addWeeks(week, 1)
  ) {
    const inWeek = visits.filter(visit => weekStart(visit.date) === week);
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
