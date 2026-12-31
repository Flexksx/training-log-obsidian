import type { ActivityDays } from "../../dashboard/core/index.ts";
import type { SwatchVariant } from "../../design-system/types.ts";
import { DAYS_PER_WEEK, type IsoDate } from "../../domains/shared/iso-date.ts";
import { formatDate, formatShortDate } from "../format.ts";
import { seriesOfActivity } from "../series.ts";

export const DAY_LABELS = ["Mon", "", "Wed", "", "Fri", "", "Sun"];

const MONTH_LABEL_MIN_WEEKS = [1, 2];

const monthOf = (date: IsoDate): number => date.toDate().getMonth();

const firstWeekOf = (today: IsoDate, weekCount: number): IsoDate =>
  today.weekStart().addWeeks(-(weekCount - 1));

export const cellVariant = (
  activities: ReadonlyMap<string, string> | undefined,
): SwatchVariant => {
  const done = [...(activities?.keys() ?? [])];
  if (done.length > 1) {
    return "mixed";
  }
  const [only] = done;
  return only ? seriesOfActivity(only) : "empty";
};

export const describeDay = (days: ActivityDays, date: IsoDate): string => {
  const done = [...(days.get(date.value)?.values() ?? [])];
  return `${formatShortDate(date)} · ${done.join(" + ") || "rest"}`;
};

export const monthLabels = (today: IsoDate, weekCount: number): string[] => {
  const firstWeek = firstWeekOf(today, weekCount);
  return Array.from({ length: weekCount }, (_, week) => {
    const date = firstWeek.addWeeks(week);
    const startsMonth =
      week === 0
        ? MONTH_LABEL_MIN_WEEKS.every(
            weeks => monthOf(date.addWeeks(weeks)) === monthOf(date),
          )
        : monthOf(date) !== monthOf(date.addWeeks(-1));
    return startsMonth && week < weekCount - 1
      ? formatDate(date, { month: "short" })
      : "";
  });
};

export const heatmapDates = (today: IsoDate, weekCount: number): IsoDate[] => {
  const firstWeek = firstWeekOf(today, weekCount);
  return Array.from({ length: weekCount * DAYS_PER_WEEK }, (_, index) =>
    firstWeek.addDays(index),
  ).filter(date => !date.isAfter(today));
};
