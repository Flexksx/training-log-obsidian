import { totalDuration, type WeekTrainingTime } from "../../dashboard/core/index.ts";
import type { Series } from "../../design-system/types.ts";
import { formatDayMonth, pluralize } from "../format.ts";
import { seriesOfActivity } from "../series.ts";

export const WEEK_COUNT = 8;

const MINIMUM_SCALE_SECONDS = 3600;

export const scaleOf = (weeks: readonly WeekTrainingTime[]): number =>
  Math.max(MINIMUM_SCALE_SECONDS, ...weeks.map(week => totalDuration(week).seconds));

export const summarizeWeek = (week: WeekTrainingTime | undefined): string =>
  week ? totalDuration(week).format() : "nothing logged";

export const describeWeek = (week: WeekTrainingTime): string =>
  [
    `Week of ${formatDayMonth(week.weekStart)}`,
    ...[...week.durations.values()].map(
      ({ label, duration }) => `${label} ${duration.format()}`,
    ),
    week.untimedVisits
      ? `${pluralize(week.untimedVisits, "session")} without duration`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

export const segmentsOf = (
  week: WeekTrainingTime,
): { series: Series; weight: number }[] => {
  const weights = new Map<Series, number>();
  for (const [key, { duration }] of week.durations) {
    const series = seriesOfActivity(key);
    weights.set(series, (weights.get(series) ?? 0) + duration.seconds);
  }
  return [...weights].map(([series, weight]) => ({ series, weight }));
};
