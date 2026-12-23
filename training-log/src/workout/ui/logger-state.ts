import type { SetTarget } from "../core/application/ports.ts";
import { seedDraft } from "./exercise-logger/draft-input/draft.ts";
import type { Draft } from "./exercise-logger/draft-input/types.ts";
import type { ExerciseFocus } from "./exercise-logger/exercise-panel.ts";
import {
  type CatalogSearch,
  closedSearch,
  searchFor,
} from "./exercise-search-bar/search-state.ts";

export type LoggerState = Readonly<{
  focus: ExerciseFocus;
  search: CatalogSearch;
  drafts: Readonly<Record<string, Readonly<Draft>>>;
}>;

export type LoggerAction =
  | { type: "select"; name: string }
  | { type: "closeAdd" }
  | { type: "search"; query: string }
  | { type: "saveDraft"; name: string; draft: Readonly<Draft> }
  | { type: "editSet"; target: SetTarget }
  | { type: "changeEdit"; draft: Readonly<Draft> }
  | { type: "cancelEdit" }
  | { type: "saveEdit"; target: SetTarget }
  | { type: "editSaved"; target: SetTarget }
  | { type: "editSaveFailed"; target: SetTarget }
  | { type: "exerciseAdded"; name: string };

export const initialLoggerState = (): LoggerState => ({
  focus: { kind: "last-exercise" },
  search: closedSearch(),
  drafts: {},
});

const withFocus = (state: LoggerState, focus: ExerciseFocus): LoggerState =>
  focus === state.focus ? state : { ...state, focus };

const editedFocus = (focus: ExerciseFocus, draft: Readonly<Draft>): ExerciseFocus => {
  switch (focus.kind) {
    case "editing-set":
      return { ...focus, draft: { ...draft } };
    case "last-exercise":
    case "appending":
    case "saving-set":
      return focus;
  }
};

const canceledFocus = (focus: ExerciseFocus): ExerciseFocus => {
  switch (focus.kind) {
    case "editing-set":
      return { kind: "appending", name: focus.target.key.name };
    case "last-exercise":
    case "appending":
    case "saving-set":
      return focus;
  }
};

const savingFocus = (focus: ExerciseFocus, target: SetTarget): ExerciseFocus => {
  switch (focus.kind) {
    case "editing-set":
      return focus.target === target ? { ...focus, kind: "saving-set" } : focus;
    case "last-exercise":
    case "appending":
    case "saving-set":
      return focus;
  }
};

const savedFocus = (focus: ExerciseFocus, target: SetTarget): ExerciseFocus => {
  switch (focus.kind) {
    case "saving-set":
      return focus.target === target
        ? { kind: "appending", name: focus.target.key.name }
        : focus;
    case "last-exercise":
    case "appending":
    case "editing-set":
      return focus;
  }
};

const failedFocus = (focus: ExerciseFocus, target: SetTarget): ExerciseFocus => {
  switch (focus.kind) {
    case "saving-set":
      return focus.target === target ? { ...focus, kind: "editing-set" } : focus;
    case "last-exercise":
    case "appending":
    case "editing-set":
      return focus;
  }
};

export const updateLoggerState = (
  state: LoggerState,
  action: LoggerAction,
): LoggerState => {
  switch (action.type) {
    case "select":
      return { ...state, focus: { kind: "appending", name: action.name } };
    case "closeAdd":
      return { ...state, search: closedSearch() };
    case "search":
      return { ...state, search: searchFor(action.query) };
    case "saveDraft":
      return {
        ...state,
        drafts: { ...state.drafts, [action.name]: { ...action.draft } },
      };
    case "editSet": {
      const set = action.target.expectedSets[action.target.index];
      if (set === undefined) {
        return state;
      }
      return {
        ...state,
        focus: {
          kind: "editing-set",
          target: action.target,
          draft: seedDraft(set),
        },
      };
    }
    case "changeEdit":
      return withFocus(state, editedFocus(state.focus, action.draft));
    case "cancelEdit":
      return withFocus(state, canceledFocus(state.focus));
    case "saveEdit":
      return withFocus(state, savingFocus(state.focus, action.target));
    case "editSaved":
      return withFocus(state, savedFocus(state.focus, action.target));
    case "editSaveFailed":
      return withFocus(state, failedFocus(state.focus, action.target));
    case "exerciseAdded":
      return {
        ...state,
        focus: { kind: "appending", name: action.name },
        search: closedSearch(),
      };
  }
};
