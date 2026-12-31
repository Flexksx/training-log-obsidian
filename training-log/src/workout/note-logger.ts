import { type App, Notice, type Plugin, type TFile } from "obsidian";
import { mount, unmount } from "svelte";
import type { ActivityFolder } from "../obsidian/activity-folder.ts";
import { registerNotePanel } from "../obsidian/note-panels.ts";
import ObsidianIcon from "../obsidian/ObsidianIcon.svelte";
import { findNoteDate, frontmatterOf } from "../obsidian/vault-notes.ts";
import { logExercise, logSet, removeSet, replaceSet } from "./core/index.ts";
import {
  loadPreviousWorkoutSessions,
  rankExerciseMatches,
  readWorkoutSession,
  updateWorkoutSession,
  watchWorkoutNote,
  WORKOUT_NOTE_TYPE,
} from "./obsidian/index.ts";
import { ExerciseLogger, type ExerciseLoggerProps } from "./ui/index.ts";

const mountLogger = (
  app: App,
  file: TFile,
  panel: HTMLElement,
  folder: ActivityFolder,
) => {
  const updateSession = updateWorkoutSession(app, file);
  const props: ExerciseLoggerProps = {
    Icon: ObsidianIcon,
    readSession: () => readWorkoutSession(app, file),
    watchSession: onChange => watchWorkoutNote(app, file, onChange),
    loadWorkoutHistory: () =>
      loadPreviousWorkoutSessions(app, folder.getSnapshot(), file),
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
  folder: ActivityFolder,
): void => {
  const { app } = plugin;
  registerNotePanel(
    plugin,
    file =>
      frontmatterOf(app, file).type === WORKOUT_NOTE_TYPE
        ? (findNoteDate(app, file)?.value ?? WORKOUT_NOTE_TYPE)
        : undefined,
    (file, panel) => mountLogger(app, file, panel, folder),
  );
};
