import type { ExerciseSet } from "./exercise-set.ts";

export class UnknownExerciseError extends Error {
  constructor(exerciseName: string) {
    super(`No "${exerciseName}" exercise in this session`);
  }
}

export class UnknownSetError extends Error {
  constructor(exerciseName: string, setIndex: number) {
    super(`"${exerciseName}" has no set ${setIndex + 1}`);
  }
}

type ExerciseFields = { name: string; sets: readonly ExerciseSet[] };

export class Exercise {
  readonly name: string;
  readonly sets: readonly ExerciseSet[];

  private constructor(fields: ExerciseFields) {
    this.name = fields.name;
    this.sets = fields.sets;
  }

  static of(name: string, sets: readonly ExerciseSet[] = []): Exercise {
    return new Exercise({ name, sets: [...sets] });
  }

  get hasSets(): boolean {
    return this.sets.length > 0;
  }

  lastSet(): ExerciseSet | undefined {
    return this.sets.at(-1);
  }

  withSet(set: ExerciseSet): Exercise {
    return new Exercise({ name: this.name, sets: [...this.sets, set] });
  }

  withoutSet(index: number): Exercise {
    if (!this.sets[index]) {
      throw new UnknownSetError(this.name, index);
    }
    return new Exercise({
      name: this.name,
      sets: this.sets.filter((_, position) => position !== index),
    });
  }
}

export type SessionTotals = {
  exerciseNames: string[];
  setCount: number;
  volumeKilograms: number;
};

export class Session {
  readonly exercises: readonly Exercise[];

  private constructor(exercises: readonly Exercise[]) {
    this.exercises = exercises;
  }

  static of(exercises: readonly Exercise[]): Session {
    return new Session([...exercises]);
  }

  exerciseNamed(name: string): Exercise | undefined {
    return this.exercises.find(exercise => exercise.name === name);
  }

  addExercise(name: string): Session {
    return this.exerciseNamed(name)
      ? this
      : new Session([...this.exercises, Exercise.of(name)]);
  }

  addSet(exerciseName: string, set: ExerciseSet): Session {
    return this.replace(this.requireExercise(exerciseName).withSet(set));
  }

  removeSet(exerciseName: string, setIndex: number): Session {
    return this.replace(this.requireExercise(exerciseName).withoutSet(setIndex));
  }

  totals(): SessionTotals {
    const exercises = this.exercises.filter(exercise => exercise.hasSets);
    const sets = exercises.flatMap(exercise => exercise.sets);
    return {
      exerciseNames: exercises.map(exercise => exercise.name),
      setCount: sets.length,
      volumeKilograms: sets.reduce(
        (total, set) => total + (set.kind === "weight" ? set.reps * set.kilograms : 0),
        0,
      ),
    };
  }

  private requireExercise(name: string): Exercise {
    const exercise = this.exerciseNamed(name);
    if (!exercise) {
      throw new UnknownExerciseError(name);
    }
    return exercise;
  }

  private replace(changed: Exercise): Session {
    return new Session(
      this.exercises.map(exercise =>
        exercise.name === changed.name ? changed : exercise,
      ),
    );
  }
}
