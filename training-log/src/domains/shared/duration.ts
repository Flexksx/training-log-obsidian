const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const MINUTES_PER_HOUR = 60;
const PLAIN_MINUTES = /^\d+(\.\d+)?$/;
const HOURS = /(\d+)\s*h/i;
const MINUTES = /(\d+)\s*m(?!o)/i;
const SECONDS = /(\d+)\s*s/i;

export const splitMinutes = (totalSeconds: number) => ({
  minutes: Math.floor(totalSeconds / SECONDS_PER_MINUTE),
  seconds: totalSeconds % SECONDS_PER_MINUTE,
});

export const joinMinutes = (minutes: number, seconds: number): number =>
  minutes * SECONDS_PER_MINUTE + seconds;

const partOf = (text: string, pattern: RegExp): number =>
  Number(text.match(pattern)?.[1] ?? 0);

const secondsOfText = (text: string): number => {
  if (PLAIN_MINUTES.test(text)) {
    return Number(text) * SECONDS_PER_MINUTE;
  }
  return (
    partOf(text, HOURS) * SECONDS_PER_HOUR +
    partOf(text, MINUTES) * SECONDS_PER_MINUTE +
    partOf(text, SECONDS)
  );
};

export class Duration {
  readonly seconds: number;

  private constructor(seconds: number) {
    this.seconds = seconds;
  }

  static fromSeconds(seconds: number): Duration | undefined {
    return Number.isFinite(seconds) && seconds > 0 ? new Duration(seconds) : undefined;
  }

  static parse(value: unknown): Duration | undefined {
    if (value == null || value === "") {
      return undefined;
    }
    const seconds =
      typeof value === "number"
        ? value * SECONDS_PER_MINUTE
        : secondsOfText(String(value).trim());
    return Duration.fromSeconds(seconds);
  }

  static total(durations: readonly (Duration | undefined)[]): Duration {
    let seconds = 0;
    for (const duration of durations) {
      seconds += duration?.seconds ?? 0;
    }
    return new Duration(seconds);
  }

  format(): string {
    const minutes = Math.round(this.seconds / SECONDS_PER_MINUTE);
    if (minutes < MINUTES_PER_HOUR) {
      return `${minutes}m`;
    }
    const rest = String(minutes % MINUTES_PER_HOUR).padStart(2, "0");
    return `${Math.floor(minutes / MINUTES_PER_HOUR)}h ${rest}m`;
  }
}
