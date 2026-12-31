import {
  Plugin,
  PluginSettingTab,
  Setting,
  type SettingDefinitionItem,
} from "obsidian";
import "../styles.css";
import { registerDashboard } from "../dashboard/register.ts";
import { registerAttendanceNoteLogger } from "../scheduled-activity/note-logger.ts";
import { registerWorkoutNoteLogger } from "../workout/note-logger.ts";
import { type SettingsData, TrainingLogSettings } from "./settings.ts";

const ACTIVITY_FOLDER_DESCRIPTION =
  "The folder with your activity notes, subfolders included. Leave it empty to read the whole vault.";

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
    registerDashboard(this, settings);
    registerWorkoutNoteLogger(this, settings);
    registerAttendanceNoteLogger(this, settings);
  }
}
