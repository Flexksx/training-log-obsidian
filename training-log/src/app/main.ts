import {
  ItemView,
  type MarkdownPostProcessorContext,
  MarkdownRenderChild,
  Notice,
  Plugin,
  PluginSettingTab,
  Setting,
  type SettingDefinitionItem,
  TFile,
  type WorkspaceLeaf,
} from "obsidian";
import { type ComponentType, createElement } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import {
  logExercise,
  logSet,
  removeSet,
  replaceSet,
} from "../workout/core/application/use-cases.ts";
import {
  loadRecentExerciseKeys,
  rankExerciseMatches,
  readWorkoutSession,
  updateWorkoutSession,
  WORKOUT_LOGGER_BLOCK,
  watchWorkoutNote,
} from "../workout/obsidian/index.ts";
import {
  ExerciseLogger,
  type ExerciseLoggerProps,
  ExerciseLoggerState,
} from "../workout/ui/index.ts";
import { WorkoutDashboard } from "./dashboard/WorkoutDashboard.tsx";
import { ErrorMessage } from "./ErrorMessage.tsx";
import { type SettingsData, TrainingLogSettings } from "./settings.ts";

const DASHBOARD_VIEW_TYPE = "training-log-dashboard";
const DASHBOARD_TITLE = "Training dashboard";
const DASHBOARD_ICON = "dumbbell";
const OPEN_DASHBOARD_LABEL = "Open training dashboard";
const ACTIVITY_FOLDER_DESCRIPTION =
  "The folder with your activity notes, subfolders included. Leave it empty to read the whole vault.";

const mountView = <Props extends Record<string, unknown>>(
  view: ComponentType<Props>,
  props: Props,
  element: HTMLElement,
  context: MarkdownPostProcessorContext,
): void => {
  const child = new MarkdownRenderChild(element);
  const root = createRoot(element);
  root.render(createElement(view, props));
  child.register(() => root.unmount());
  context.addChild(child);
};

class DashboardView extends ItemView {
  readonly #settings: TrainingLogSettings;

  constructor(leaf: WorkspaceLeaf, settings: TrainingLogSettings) {
    super(leaf);
    this.#settings = settings;
  }

  override getViewType(): string {
    return DASHBOARD_VIEW_TYPE;
  }

  override getDisplayText(): string {
    return DASHBOARD_TITLE;
  }

  override getIcon(): string {
    return DASHBOARD_ICON;
  }

  override onOpen(): Promise<void> {
    const root = createRoot(this.contentEl);
    root.render(
      createElement(WorkoutDashboard, {
        app: this.app,
        settings: this.#settings,
      }),
    );
    this.register(() => root.unmount());
    return Promise.resolve();
  }
}

class TrainingLogSettingTab extends PluginSettingTab {
  readonly #settings: TrainingLogSettings;
  readonly #save: (data: SettingsData) => Promise<void>;

  constructor(plugin: Plugin, settings: TrainingLogSettings) {
    super(plugin.app, plugin);
    this.#settings = settings;
    this.#save = data => plugin.saveData(data);
  }

  override display(): void {
    this.containerEl.empty();
    const setting = new Setting(this.containerEl)
      .setName("Activity folder")
      .setDesc(ACTIVITY_FOLDER_DESCRIPTION);
    this.#renderActivityFolder(setting);
  }

  override getSettingDefinitions(): SettingDefinitionItem[] {
    return [
      {
        name: "Activity folder",
        desc: ACTIVITY_FOLDER_DESCRIPTION,
        render: setting => this.#renderActivityFolder(setting),
      },
    ];
  }

  #renderActivityFolder(setting: Setting): void {
    setting.addText(text =>
      text
        .setPlaceholder("Whole vault")
        .setValue(this.#settings.activityFolder)
        .onChange(folderPath => this.#setActivityFolder(folderPath)),
    );
  }

  #setActivityFolder(folderPath: string): void {
    this.#settings.activityFolder = folderPath;
    void this.#save(this.#settings.toData());
  }
}

export default class WorkoutTrackerPlugin extends Plugin {
  readonly #exerciseLoggerStatesByNotePath = new Map<string, ExerciseLoggerState>();

  override async onload(): Promise<void> {
    const settings = new TrainingLogSettings(await this.loadData());
    this.addSettingTab(new TrainingLogSettingTab(this, settings));
    this.registerView(DASHBOARD_VIEW_TYPE, leaf => new DashboardView(leaf, settings));
    this.addRibbonIcon(
      DASHBOARD_ICON,
      OPEN_DASHBOARD_LABEL,
      () => void this.#openDashboard(),
    );
    this.registerMarkdownCodeBlockProcessor(
      WORKOUT_LOGGER_BLOCK,
      (_source, element, context) => {
        const file = this.app.vault.getAbstractFileByPath(context.sourcePath);
        if (!(file instanceof TFile)) {
          mountView(
            ErrorMessage,
            { message: `Exercise logger: cannot find ${context.sourcePath}` },
            element,
            context,
          );
          return;
        }
        const updateSession = updateWorkoutSession(this.app, file);
        mountView<ExerciseLoggerProps>(
          ExerciseLogger,
          {
            ui: this.#exerciseLoggerStateFor(file.path),
            readSession: () => readWorkoutSession(this.app, file),
            watchSession: onChange => watchWorkoutNote(this.app, file, onChange),
            loadRecentKeys: () =>
              loadRecentExerciseKeys(this.app, settings.activityFolder, file),
            rankMatches: rankExerciseMatches,
            onAddExercise: key => logExercise(key, updateSession),
            onLogSet: (key, set) => logSet(key, set, updateSession),
            onReplaceSet: (target, set) => replaceSet(target, set, updateSession),
            onRemoveSet: target => removeSet(target, updateSession),
            notify: message => new Notice(message),
          },
          element,
          context,
        );
      },
    );
  }

  async #openDashboard(): Promise<void> {
    const { workspace } = this.app;
    const [openDashboard] = workspace.getLeavesOfType(DASHBOARD_VIEW_TYPE);
    if (openDashboard) {
      return workspace.revealLeaf(openDashboard);
    }
    return workspace
      .getLeaf("tab")
      .setViewState({ type: DASHBOARD_VIEW_TYPE, active: true });
  }

  #exerciseLoggerStateFor(notePath: string): ExerciseLoggerState {
    const state =
      this.#exerciseLoggerStatesByNotePath.get(notePath) ?? new ExerciseLoggerState();
    this.#exerciseLoggerStatesByNotePath.set(notePath, state);
    return state;
  }
}
