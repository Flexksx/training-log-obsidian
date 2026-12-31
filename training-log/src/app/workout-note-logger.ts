import { type App, Notice, type Plugin, type TFile } from "obsidian";
import { mount, unmount } from "svelte";
import { registerNotePanel } from "../obsidian/note-panels.ts";
import { findNoteDate, frontmatterOf } from "../obsidian/vault-notes.ts";
import {
  logExercise,
  logSet,
  removeSet,
  replaceSet,
} from "../workout/core/application/use-cases.ts";
import {
  loadPreviousWorkoutSessions,
  rankExerciseMatches,
  readWorkoutSession,
  updateWorkoutSession,
  watchWorkoutNote,
  WORKOUT_NOTE_TYPE,
} from "../workout/obsidian/index.ts";
import { ExerciseLogger, type ExerciseLoggerProps } from "../workout/ui/index.ts";
import ObsidianIcon from "./ObsidianIcon.svelte";
import type { TrainingLogSettings } from "./settings.ts";

const mountLogger = (
  app: App,
  file: TFile,
  panel: HTMLElement,
  settings: TrainingLogSettings,
) => {
  const updateSession = updateWorkoutSession(app, file);
  const props: ExerciseLoggerProps = {
    Icon: ObsidianIcon,
    readSession: () => readWorkoutSession(app, file),
    watchSession: onChange => watchWorkoutNote(app, file, onChange),
    loadWorkoutHistory: () =>
      loadPreviousWorkoutSessions(app, settings.activityFolder, file),
    rankMatches: rankExerciseMatches,
    onAddExercise: key => logExercise(key, updateSession),
    onLogSet: (key, set) => logSet(key, set, updateSession),
    onReplaceSet: (target, set) => replaceSet(target, set, updateSession),
    onRemoveSet: target => removeSet(target, updateSession),
    notify: message => new Notice(message),
  };
  const logger = mount(ExerciseLogger, { target: panel, props });
  return { destroy: () => void unmount(logger) };
};

export const registerWorkoutNoteLogger = (
  plugin: Plugin,
  settings: TrainingLogSettings,
): void => {
  const { app } = plugin;
  registerNotePanel(
    plugin,
    file =>
      frontmatterOf(app, file).type === WORKOUT_NOTE_TYPE
        ? (findNoteDate(app, file)?.value ?? WORKOUT_NOTE_TYPE)
        : undefined,
    (file, panel) => mountLogger(app, file, panel, settings),
  );
};
