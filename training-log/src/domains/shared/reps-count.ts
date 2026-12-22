export class RepsCount {
  readonly value: number;

  private constructor(value: number) {
    this.value = value;
  }

  static parse(value: unknown): RepsCount | undefined {
    if (value == null || value === "") {
      return undefined;
    }
    const candidate = Number(value);
    return Number.isInteger(candidate) && candidate > 0
      ? new RepsCount(candidate)
      : undefined;
  }

  static of(value: number): RepsCount {
    if (!Number.isInteger(value) || value <= 0) {
      throw new RangeError(`${value} is not a positive reps count`);
    }
    return new RepsCount(value);
  }
}
