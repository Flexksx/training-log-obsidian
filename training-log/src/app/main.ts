import {
  ItemView,
  Plugin,
  PluginSettingTab,
  Setting,
  type SettingDefinitionItem,
  type WorkspaceLeaf,
} from "obsidian";
import { mount, unmount } from "svelte";
import "../styles.css";
import { registerAttendanceNoteLogger } from "../scheduled-activity/note-logger.ts";
import { registerWorkoutNoteLogger } from "../workout/note-logger.ts";
import WorkoutDashboard from "./dashboard/WorkoutDashboard.svelte";
import { type SettingsData, TrainingLogSettings } from "./settings.ts";

const DASHBOARD_VIEW_TYPE = "training-log-dashboard";
const DASHBOARD_TITLE = "Training dashboard";
const DASHBOARD_ICON = "dumbbell";
const OPEN_DASHBOARD_LABEL = "Open training dashboard";
const ACTIVITY_FOLDER_DESCRIPTION =
  "The folder with your activity notes, subfolders included. Leave it empty to read the whole vault.";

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
    const dashboard = mount(WorkoutDashboard, {
      target: this.contentEl,
      props: {
        app: this.app,
        settings: this.#settings,
      },
    });
    this.register(() => void unmount(dashboard));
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
  override async onload(): Promise<void> {
    const settings = new TrainingLogSettings(await this.loadData());
    this.addSettingTab(new TrainingLogSettingTab(this, settings));
    this.registerView(DASHBOARD_VIEW_TYPE, leaf => new DashboardView(leaf, settings));
    this.addRibbonIcon(
      DASHBOARD_ICON,
      OPEN_DASHBOARD_LABEL,
      () => void this.#openDashboard(),
    );
    this.addCommand({
      id: "open-dashboard",
      name: "Open Dashboard",
      callback: () => this.#openDashboard(),
    });
    registerWorkoutNoteLogger(this, settings);
    registerAttendanceNoteLogger(this, settings);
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
}
