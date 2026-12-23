import type { Series } from "../../design-system/types.ts";
import { ACTIVITIES } from "../../domains/activity/activities.ts";
import { totalDuration, type WeekEnergy } from "../../domains/activity/energy.ts";
import { formatDayMonth, pluralize } from "../format.ts";
import { SERIES_OF_ACTIVITY } from "../series.ts";

export const WEEK_COUNT = 8;

const MINIMUM_SCALE_SECONDS = 3600;

export const scaleOf = (weeks: readonly WeekEnergy[]): number =>
  Math.max(MINIMUM_SCALE_SECONDS, ...weeks.map(week => totalDuration(week).seconds));

export const summarizeWeek = (week: WeekEnergy | undefined): string =>
  week
    ? `${totalDuration(week).format()} · ${week.kilocalories.format()}`
    : "nothing logged";

export const describeWeek = (week: WeekEnergy): string =>
  [
    `Week of ${formatDayMonth(week.weekStart)}`,
    ...ACTIVITIES.filter(activity => week.durations[activity.key].seconds).map(
      activity => `${activity.label} ${week.durations[activity.key].format()}`,
    ),
    week.kilocalories.format(),
    week.untimedVisits
      ? `${pluralize(week.untimedVisits, "session")} without duration`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

export const segmentsOf = (week: WeekEnergy): { series: Series; weight: number }[] =>
  ACTIVITIES.filter(activity => week.durations[activity.key].seconds).map(activity => ({
    series: SERIES_OF_ACTIVITY[activity.key],
    weight: week.durations[activity.key].seconds,
  }));
