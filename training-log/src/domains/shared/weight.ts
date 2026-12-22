export class Weight {
  readonly kilograms: number;

  private constructor(kilograms: number) {
    this.kilograms = kilograms;
  }

  static parse(value: unknown): Weight | undefined {
    if (value == null || value === "") {
      return undefined;
    }
    const kilograms = Number(value);
    return Number.isFinite(kilograms) && kilograms > 0
      ? new Weight(kilograms)
      : undefined;
  }

  static of(kilograms: number): Weight {
    if (!Number.isFinite(kilograms) || kilograms <= 0) {
      throw new RangeError(`${kilograms} is not a positive weight`);
    }
    return new Weight(kilograms);
  }
}
