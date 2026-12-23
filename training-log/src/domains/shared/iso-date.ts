const DAY_MILLISECONDS = 86_400_000;
export const DAYS_PER_WEEK = 7;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_LENGTH = 10;

const pad = (value: number): string => String(value).padStart(2, "0");

const dateOf = (value: string): Date => {
  const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

const textOf = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export class IsoDate {
  readonly value: string;

  private constructor(value: string) {
    this.value = value;
  }

  static parse(value: unknown): IsoDate | undefined {
    const candidate = String(value ?? "").trim();
    return ISO_DATE.test(candidate) && textOf(dateOf(candidate)) === candidate
      ? new IsoDate(candidate)
      : undefined;
  }

  static of(value: string): IsoDate {
    const date = IsoDate.parse(value);
    if (!date) {
      throw new RangeError(`${value} is not an ISO date`);
    }
    return date;
  }

  static firstOf(...values: readonly unknown[]): IsoDate | undefined {
    for (const value of values) {
      const candidate = String(value ?? "")
        .trim()
        .slice(0, ISO_DATE_LENGTH);
      const date = IsoDate.parse(candidate);
      if (date) {
        return date;
      }
    }
    return undefined;
  }

  static fromDate(date: Date): IsoDate {
    return IsoDate.of(textOf(date));
  }

  static today(): IsoDate {
    return IsoDate.fromDate(new Date());
  }

  get weekdayIndex(): number {
    return (this.toDate().getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;
  }

  addDays(days: number): IsoDate {
    const result = this.toDate();
    result.setDate(result.getDate() + days);
    return IsoDate.fromDate(result);
  }

  addWeeks(weeks: number): IsoDate {
    return this.addDays(weeks * DAYS_PER_WEEK);
  }

  daysSince(other: IsoDate): number {
    return Math.round(
      (this.toDate().getTime() - other.toDate().getTime()) / DAY_MILLISECONDS,
    );
  }

  weekStart(): IsoDate {
    return this.addDays(-this.weekdayIndex);
  }

  weekEnd(): IsoDate {
    return this.weekStart().addDays(DAYS_PER_WEEK - 1);
  }

  toDate(): Date {
    return dateOf(this.value);
  }

  compare(other: IsoDate): number {
    if (this.value === other.value) {
      return 0;
    }
    return this.value < other.value ? -1 : 1;
  }

  equals(other: IsoDate): boolean {
    return this.value === other.value;
  }

  isBefore(other: IsoDate): boolean {
    return this.compare(other) < 0;
  }

  isAfter(other: IsoDate): boolean {
    return this.compare(other) > 0;
  }

  toString(): string {
    return this.value;
  }
}
