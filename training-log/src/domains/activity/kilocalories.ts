const LOCALE = "en-GB";

export class Kilocalories {
  readonly amount: number;

  private constructor(amount: number) {
    this.amount = amount;
  }

  static parse(value: unknown): Kilocalories | undefined {
    if (value == null || value === "") {
      return undefined;
    }
    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0 ? new Kilocalories(amount) : undefined;
  }

  static total(values: readonly (Kilocalories | undefined)[]): Kilocalories {
    let amount = 0;
    for (const value of values) {
      amount += value?.amount ?? 0;
    }
    return new Kilocalories(amount);
  }

  format(): string {
    return `${Math.round(this.amount).toLocaleString(LOCALE)} kcal`;
  }
}
