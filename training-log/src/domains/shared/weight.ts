export type WeightUnit = "kg" | "lbs";

const KILOGRAMS_PER_POUND = 0.45359237;

export class Weight {
  readonly amount: number;
  readonly unit: WeightUnit;

  private constructor(amount: number, unit: WeightUnit) {
    this.amount = amount;
    this.unit = unit;
  }

  get kilograms(): number {
    return this.unit === "kg" ? this.amount : this.amount * KILOGRAMS_PER_POUND;
  }

  static parse(value: unknown, unit: WeightUnit): Weight | undefined {
    if (typeof value !== "number" && typeof value !== "string") {
      return undefined;
    }
    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0 ? new Weight(amount, unit) : undefined;
  }

  static of(amount: number, unit: WeightUnit): Weight {
    const weight = Weight.parse(amount, unit);
    if (weight === undefined) {
      throw new RangeError(`${amount} is not a positive weight`);
    }
    return weight;
  }
}
