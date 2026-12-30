import { MarkdownView, Notice, type Plugin, type TFile } from "obsidian";
import { mount, unmount } from "svelte";
import { GYM } from "../domains/activity/activities.ts";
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
} from "../workout/obsidian/index.ts";
import { ExerciseLogger, type ExerciseLoggerProps } from "../workout/ui/index.ts";
import ObsidianIcon from "./ObsidianIcon.svelte";
import type { TrainingLogSettings } from "./settings.ts";

const LOGGER_LAYOUT = "workout-note-layout";

type MountedLogger = {
  readonly file: TFile;
  readonly date: string | undefined;
  readonly attach: (content: HTMLElement) => void;
  readonly remove: () => void;
};

const mountLogger = (
  view: MarkdownView,
  file: TFile,
  date: string | undefined,
  settings: TrainingLogSettings,
): MountedLogger => {
  const { app } = view;
  let content = view.contentEl;
  const element = content.createDiv({ cls: "workout-note-logger", prepend: true });
  content.addClass(LOGGER_LAYOUT);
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
  const logger = mount(ExerciseLogger, { target: element, props });
  return {
    file,
    date,
    attach: target => {
      if (element.parentElement !== target) {
        content.removeClass(LOGGER_LAYOUT);
        target.prepend(element);
        target.addClass(LOGGER_LAYOUT);
        content = target;
      }
    },
    remove: () => {
      void unmount(logger);
      element.remove();
      content.removeClass(LOGGER_LAYOUT);
    },
  };
};

export const registerWorkoutNoteLogger = (
  plugin: Plugin,
  settings: TrainingLogSettings,
): void => {
  const { workspace, metadataCache, vault } = plugin.app;
  const mounted = new Map<MarkdownView, MountedLogger>();
  let disposed = false;

  const sync = () => {
    if (disposed) {
      return;
    }
    const workoutViews = new Set<MarkdownView>();
    workspace.iterateAllLeaves(({ view }) => {
      if (!(view instanceof MarkdownView) || !view.file) {
        return;
      }
      const file = view.file;
      if (frontmatterOf(plugin.app, file).type !== GYM.noteType) {
        return;
      }
      workoutViews.add(view);
      const date = findNoteDate(plugin.app, file)?.value;
      const current = mounted.get(view);
      if (current?.file !== file || current.date !== date) {
        current?.remove();
        mounted.set(view, mountLogger(view, file, date, settings));
      } else {
        current.attach(view.contentEl);
      }
    });
    for (const [view, logger] of mounted) {
      if (!workoutViews.has(view)) {
        logger.remove();
        mounted.delete(view);
      }
    }
  };

  plugin.registerEvent(workspace.on("layout-change", sync));
  plugin.registerEvent(workspace.on("active-leaf-change", sync));
  plugin.registerEvent(workspace.on("file-open", sync));
  plugin.registerEvent(metadataCache.on("changed", sync));
  plugin.registerEvent(vault.on("rename", sync));
  plugin.register(() => {
    disposed = true;
    for (const logger of mounted.values()) {
      logger.remove();
    }
    mounted.clear();
  });
  workspace.onLayoutReady(sync);
};
