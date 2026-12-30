import type { WorkoutSession } from "../core/domain/workout.ts";

type WorkoutHistory = readonly WorkoutSession[];

export type ResourceState<Value> =
  | { readonly kind: "loading" }
  | { readonly kind: "ready"; readonly value: Value }
  | { readonly kind: "failed"; readonly error: Error };

export type LoggerLoadState = {
  readonly session: ResourceState<WorkoutSession>;
  readonly history: ResourceState<WorkoutHistory>;
};

export type LoggerLoadAction =
  | { readonly type: "sessionLoaded"; readonly session: WorkoutSession }
  | { readonly type: "sessionFailed"; readonly error: Error }
  | { readonly type: "historyLoaded"; readonly history: WorkoutHistory }
  | { readonly type: "historyFailed"; readonly error: Error };

export type LoggerLoadView =
  | { readonly kind: "loading" }
  | { readonly kind: "failed"; readonly error: Error }
  | {
      readonly kind: "ready";
      readonly session: WorkoutSession;
      readonly history: WorkoutHistory;
    };

export const initialLoggerLoadState = (): LoggerLoadState => ({
  session: { kind: "loading" },
  history: { kind: "loading" },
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
    case "historyLoaded":
      return { ...state, history: { kind: "ready", value: action.history } };
    case "historyFailed":
      return { ...state, history: { kind: "failed", error: action.error } };
  }
};

const failedView = (error: Error): LoggerLoadView => ({ kind: "failed", error });

const loadingOrFailureOf = (history: ResourceState<WorkoutHistory>): LoggerLoadView => {
  switch (history.kind) {
    case "failed":
      return failedView(history.error);
    case "loading":
    case "ready":
      return { kind: "loading" };
  }
};

const readyOrFailureOf = (
  session: WorkoutSession,
  history: ResourceState<WorkoutHistory>,
): LoggerLoadView => {
  switch (history.kind) {
    case "failed":
      return failedView(history.error);
    case "loading":
      return { kind: "loading" };
    case "ready":
      return { kind: "ready", session, history: history.value };
  }
};

export const loggerLoadViewOf = (state: LoggerLoadState): LoggerLoadView => {
  switch (state.session.kind) {
    case "failed":
      return failedView(state.session.error);
    case "loading":
      return loadingOrFailureOf(state.history);
    case "ready":
      return readyOrFailureOf(state.session.value, state.history);
  }
};
