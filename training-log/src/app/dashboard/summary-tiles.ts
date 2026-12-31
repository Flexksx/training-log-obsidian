import { Duration } from "../../domains/shared/duration.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import { formatDate, formatRelativeDay, pluralize } from "../format.ts";
import {
  type ActivityDays,
  countActivities,
  countByActivity,
  lastActivity,
  WEEKLY_TARGET,
  weekStreaks,
} from "./consistency.ts";
import type { Visit } from "./visit.ts";

const LOOKBACK_WEEKS = 4;
const AVERAGE_DECIMALS = 1;

export type TileContent = {
  label: string;
  value: string;
  unit?: string;
  detail: string;
};

export type SummaryTiles = {
  week: TileContent;
  pips: boolean[];
  streak: TileContent;
  lookback: TileContent;
  lastSession: TileContent;
};

const describeLast = (
  visits: readonly Visit[],
  date: IsoDate,
  labels: readonly string[],
): string => {
  const duration = Duration.total(
    visits.filter(visit => visit.date.equals(date)).map(visit => visit.duration),
  );
  return [
    labels.join(" + "),
    formatDate(date, { weekday: "short" }),
    ...(duration.seconds ? [duration.format()] : []),
  ].join(" · ");
};

export const summarizeTiles = (
  days: ActivityDays,
  today: IsoDate,
  visits: readonly Visit[],
): SummaryTiles => {
  const thisWeek = countActivities(days, today.weekStart(), today);
  const remaining = Math.max(0, WEEKLY_TARGET - thisWeek);
  const streak = weekStreaks(days, today);
  const lookbackStart = today.addWeeks(-LOOKBACK_WEEKS).addDays(1);
  const lookbackAverage = countActivities(days, lookbackStart, today) / LOOKBACK_WEEKS;
  const split = countByActivity(days, lookbackStart, today);
  const last = lastActivity(days, today);

  return {
    week: {
      label: "This week",
      value: String(thisWeek),
      unit: `/ ${WEEKLY_TARGET}`,
      detail: remaining ? `${pluralize(remaining, "session")} to go` : "Target hit",
    },
    pips: Array.from(
      { length: Math.max(WEEKLY_TARGET, thisWeek) },
      (_, index) => index < thisWeek,
    ),
    streak: {
      label: "Week streak",
      value: String(streak.current),
      unit: streak.current === 1 ? "week" : "weeks",
      detail: `at ${WEEKLY_TARGET}+ per week · best ${streak.best}`,
    },
    lookback: {
      label: `Last ${LOOKBACK_WEEKS} weeks`,
      value: lookbackAverage.toFixed(AVERAGE_DECIMALS),
      unit: "/ week",
      detail: [...split.values()]
        .map(({ label, count }) => `${label} ${count}`)
        .join(" · "),
    },
    lastSession: {
      label: "Last session",
      value: last ? formatRelativeDay(last.date, today) : "None",
      detail: last ? describeLast(visits, last.date, last.labels) : "Log one to start",
    },
  };
};
