import type { ExerciseKey } from "../core/domain/exercise-key.ts";
import type { WorkoutSession } from "../core/domain/workout.ts";

export type ResourceState<Value> =
  | { readonly kind: "loading" }
  | { readonly kind: "ready"; readonly value: Value }
  | { readonly kind: "failed"; readonly error: Error };

export type LoggerLoadState = {
  readonly session: ResourceState<WorkoutSession>;
  readonly recentKeys: ResourceState<readonly ExerciseKey[]>;
};

export type LoggerLoadAction =
  | { readonly type: "sessionLoaded"; readonly session: WorkoutSession }
  | { readonly type: "sessionFailed"; readonly error: Error }
  | { readonly type: "recentKeysLoaded"; readonly recentKeys: readonly ExerciseKey[] }
  | { readonly type: "recentKeysFailed"; readonly error: Error };

export type LoggerLoadView =
  | { readonly kind: "loading" }
  | { readonly kind: "failed"; readonly error: Error }
  | {
      readonly kind: "ready";
      readonly session: WorkoutSession;
      readonly recentKeys: readonly ExerciseKey[];
    };

export const initialLoggerLoadState = (): LoggerLoadState => ({
  session: { kind: "loading" },
  recentKeys: { kind: "loading" },
});

export const updateLoggerLoadState = (
  state: LoggerLoadState,
  action: LoggerLoadAction,
): LoggerLoadState => {
  switch (action.type) {
    case "sessionLoaded":
      return { ...state, session: { kind: "ready", value: action.session } };
    case "sessionFailed":
      return { ...state, session: { kind: "failed", error: action.error } };
    case "recentKeysLoaded":
      return { ...state, recentKeys: { kind: "ready", value: action.recentKeys } };
    case "recentKeysFailed":
      return { ...state, recentKeys: { kind: "failed", error: action.error } };
  }
};

const failedView = (error: Error): LoggerLoadView => ({ kind: "failed", error });

const loadingOrFailureOf = (
  recentKeys: ResourceState<readonly ExerciseKey[]>,
): LoggerLoadView => {
  switch (recentKeys.kind) {
    case "failed":
      return failedView(recentKeys.error);
    case "loading":
    case "ready":
      return { kind: "loading" };
  }
};

const readyOrFailureOf = (
  session: WorkoutSession,
  recentKeys: ResourceState<readonly ExerciseKey[]>,
): LoggerLoadView => {
  switch (recentKeys.kind) {
    case "failed":
      return failedView(recentKeys.error);
    case "loading":
      return { kind: "loading" };
    case "ready":
      return { kind: "ready", session, recentKeys: recentKeys.value };
  }
};

export const loggerLoadViewOf = (state: LoggerLoadState): LoggerLoadView => {
  switch (state.session.kind) {
    case "failed":
      return failedView(state.session.error);
    case "loading":
      return loadingOrFailureOf(state.recentKeys);
    case "ready":
      return readyOrFailureOf(state.session.value, state.recentKeys);
  }
};
