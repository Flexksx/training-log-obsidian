import { Duration } from "../../../domains/shared/duration.ts";
import type { IsoDate } from "../../../domains/shared/iso-date.ts";
import type { Visit } from "./visit.ts";

export type WeekTrainingTime = {
  weekStart: IsoDate;
  durations: ReadonlyMap<
    string,
    { readonly label: string; readonly duration: Duration }
  >;
  untimedVisits: number;
};

export const weeklyTrainingTime = (
  visits: readonly Visit[],
  today: IsoDate,
  weekCount: number,
): WeekTrainingTime[] => {
  const firstTimed = visits
    .filter(visit => visit.duration && !visit.date.isAfter(today))
    .map(visit => visit.date)
    .sort((left, right) => left.compare(right))[0];
  if (!firstTimed) {
    return [];
  }
  const weeks: WeekTrainingTime[] = [];
  const thisWeek = today.weekStart();
  const elapsedVisits = visits.filter(visit => !visit.date.isAfter(today));
  for (
    let week = firstTimed.weekStart();
    !week.isAfter(thisWeek);
    week = week.addWeeks(1)
  ) {
    const inWeek = elapsedVisits.filter(visit => visit.date.weekStart().equals(week));
    weeks.push({
      weekStart: week,
      durations: durationsByActivity(inWeek),
      untimedVisits: inWeek.filter(visit => !visit.duration).length,
    });
  }
  return weeks.slice(-weekCount);
};

const durationsByActivity = (visits: readonly Visit[]) => {
  const durations = new Map<string, { label: string; duration: Duration }>();
  for (const { activity, duration } of visits) {
    if (duration) {
      durations.set(activity.key, {
        label: activity.label,
        duration: Duration.total([durations.get(activity.key)?.duration, duration]),
      });
    }
  }
  return durations;
};

export const totalDuration = (week: WeekTrainingTime): Duration =>
  Duration.total([...week.durations.values()].map(activity => activity.duration));
