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

const EDITOR_TITLE = ":scope > .markdown-source-view .cm-sizer > .inline-title";
const READING_TITLE =
  ":scope > .markdown-reading-view .markdown-preview-sizer > .mod-header > .inline-title";

type MountedLogger = {
  readonly file: TFile;
  readonly date: string | undefined;
  readonly attach: () => void;
  readonly remove: () => void;
};

const mountLogger = (
  view: MarkdownView,
  file: TFile,
  date: string | undefined,
  settings: TrainingLogSettings,
): MountedLogger => {
  const { app } = view;
  const panel = view.contentEl.ownerDocument.createElement("div");
  panel.className = "workout-note-logger";
  const placeBelowTitle = () => {
    const selector = view.getMode() === "source" ? EDITOR_TITLE : READING_TITLE;
    const title = view.contentEl.querySelector(selector);
    if (title && title.nextElementSibling !== panel) {
      title.after(panel);
    }
  };
  const observer = new MutationObserver(placeBelowTitle);
  let observedContent: HTMLElement | undefined;
  const attach = () => {
    const { contentEl } = view;
    if (observedContent !== contentEl) {
      observer.disconnect();
      observer.observe(contentEl, { childList: true, subtree: true });
      observedContent = contentEl;
    }
    placeBelowTitle();
  };
  attach();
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
  return {
    file,
    date,
    attach,
    remove: () => {
      observer.disconnect();
      void unmount(logger);
      panel.remove();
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
        current.attach();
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
