export class ExerciseKey {
  readonly name: string;

  private constructor(name: string) {
    this.name = name;
  }

  static parse(input: string): ExerciseKey | undefined {
    const name = input.trim();
    return name && !/[\r\n]/.test(name) ? new ExerciseKey(name) : undefined;
  }

  static of(input: string): ExerciseKey {
    const key = ExerciseKey.parse(input);
    if (key === undefined) {
      throw new Error("An exercise name must be nonempty and fit on one line");
    }
    return key;
  }

  get normalizedName(): string {
    return this.name.toLowerCase().replace(/[^a-z0-9]/g, "");
  }
}
