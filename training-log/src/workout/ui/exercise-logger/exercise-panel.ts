import type { SetTarget } from "../../core/application/ports.ts";
import type { ExerciseLog } from "../../core/domain/workout.ts";
import type { Draft } from "./draft-input/types.ts";

type SetEdit = {
  readonly target: SetTarget;
  readonly draft: Readonly<Draft>;
};

export type ExerciseFocus =
  | { readonly kind: "last-exercise" }
  | { readonly kind: "appending"; readonly name: string }
  | (SetEdit & { readonly kind: "editing-set" })
  | (SetEdit & { readonly kind: "saving-set" });

type SetForm = {
  readonly draft: Readonly<Draft>;
  readonly changeDraft: (draft: Readonly<Draft>) => Readonly<Draft>;
  readonly submit: () => void;
};

export type SetRowActions = {
  readonly edit: () => void;
  readonly remove: () => void;
};

export type ExercisePanel =
  | { readonly kind: "collapsed"; readonly select: () => void }
  | (SetForm & {
      readonly kind: "appending";
      readonly rowActions: (index: number) => SetRowActions;
    })
  | (SetForm & {
      readonly kind: "editing-set";
      readonly number: number;
      readonly cancel: () => void;
    })
  | { readonly kind: "saving-set"; readonly number: number };

const focusedExerciseName = (focus: ExerciseFocus): string | undefined => {
  switch (focus.kind) {
    case "last-exercise":
      return undefined;
    case "appending":
      return focus.name;
    case "editing-set":
    case "saving-set":
      return focus.target.key.name;
  }
};

export const focusedExerciseOf = (
  exercises: readonly ExerciseLog[],
  focus: ExerciseFocus,
): ExerciseLog | undefined => {
  const focusedName = focusedExerciseName(focus);
  return (
    exercises.find(exercise => exercise.key.name === focusedName) ?? exercises.at(-1)
  );
};
