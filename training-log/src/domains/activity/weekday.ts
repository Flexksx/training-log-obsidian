import { type IsoDate, weekdayIndex } from "../shared/iso-date.ts";

export const WEEKDAY_NAMES = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export type WeekdayName = (typeof WEEKDAY_NAMES)[number];

const WEEKDAY_LENGTH = 3;

export class Weekday {
  static readonly ALL: readonly Weekday[] = WEEKDAY_NAMES.map(
    (name, index) => new Weekday(index, name),
  );

  readonly index: number;
  readonly name: WeekdayName;

  private constructor(index: number, name: WeekdayName) {
    this.index = index;
    this.name = name;
  }

  static at(index: number): Weekday {
    const weekday = Weekday.ALL[index];
    if (!weekday) {
      throw new RangeError(`${index} is not a weekday index`);
    }
    return weekday;
  }

  static parse(value: unknown): Weekday | undefined {
    const name = String(value ?? "")
      .trim()
      .toLowerCase()
      .slice(0, WEEKDAY_LENGTH);
    return Weekday.ALL.find(weekday => weekday.name === name);
  }

  static ofDate(date: IsoDate): Weekday {
    return Weekday.at(weekdayIndex(date));
  }

  equals(other: Weekday): boolean {
    return this.index === other.index;
  }
}
