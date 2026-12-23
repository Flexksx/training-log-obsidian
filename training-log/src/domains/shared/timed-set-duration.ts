import { Duration } from "./duration.ts";

const SECONDS_PER_MINUTE = 60;

const isNonNegativeFinite = (value: number): boolean =>
  Number.isFinite(value) && value >= 0;

export class TimedSetDuration {
  readonly minutes: number;
  readonly seconds: number;

  private constructor(minutes: number, seconds: number) {
    this.minutes = minutes;
    this.seconds = seconds;
  }

  static of(minutes: number, seconds: number): TimedSetDuration | undefined {
    if (!isNonNegativeFinite(minutes) || !isNonNegativeFinite(seconds)) {
      return undefined;
    }
    const totalSeconds = minutes * SECONDS_PER_MINUTE + seconds;
    if (totalSeconds <= 0) {
      return undefined;
    }
    const normalizedMinutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
    return new TimedSetDuration(
      normalizedMinutes,
      totalSeconds - normalizedMinutes * SECONDS_PER_MINUTE,
    );
  }

  get totalSeconds(): number {
    return this.minutes * SECONDS_PER_MINUTE + this.seconds;
  }

  toDuration(): Duration {
    const duration = Duration.fromSeconds(this.totalSeconds);
    if (duration === undefined) {
      throw new RangeError(`${this.totalSeconds} is not a positive duration`);
    }
    return duration;
  }
}
