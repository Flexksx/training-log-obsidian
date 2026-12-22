import {
  daysBetween,
  fromIsoDate,
  type IsoDate,
} from "../domains/activity/iso-date.ts";

const LOCALE = "en-GB";
const DAYS_SHOWN_AS_RELATIVE = 7;

export const formatDate = (
  date: IsoDate,
  options: Intl.DateTimeFormatOptions,
): string => fromIsoDate(date).toLocaleDateString(LOCALE, options);

export const formatDayMonth = (date: IsoDate): string =>
  formatDate(date, { day: "numeric", month: "short" });

export const formatShortDate = (date: IsoDate): string =>
  formatDate(date, { weekday: "short", day: "numeric", month: "short" });

export const formatRelativeDay = (date: IsoDate, today: IsoDate): string => {
  const days = daysBetween(date, today);
  if (days === 0) {
    return "Today";
  }
  if (days === 1) {
    return "Yesterday";
  }
  return days < DAYS_SHOWN_AS_RELATIVE ? `${days} days ago` : formatDayMonth(date);
};

export const formatCount = (value: number): string =>
  Math.round(value).toLocaleString(LOCALE);

export const pluralize = (count: number, word: string): string =>
  `${count} ${word}${count === 1 ? "" : "s"}`;
