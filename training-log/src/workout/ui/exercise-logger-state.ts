import {
  initialLoggerState,
  type LoggerAction,
  type LoggerState,
  updateLoggerState,
} from "./logger-state.ts";

export class ExerciseLoggerState {
  #value = initialLoggerState();
  readonly #listeners = new Set<() => void>();

  get value(): LoggerState {
    return this.#value;
  }

  dispatch(action: LoggerAction): void {
    const next = updateLoggerState(this.#value, action);
    if (next === this.#value) {
      return;
    }
    this.#value = next;
    for (const listener of this.#listeners) {
      listener();
    }
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };
}
