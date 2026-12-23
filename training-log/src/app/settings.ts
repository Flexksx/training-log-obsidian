export type SettingsData = { activityFolder: string };

const WHOLE_VAULT = "";

export class TrainingLogSettings {
  #activityFolder = WHOLE_VAULT;
  readonly #listeners = new Set<() => void>();

  constructor(saved: unknown) {
    if (!saved || typeof saved !== "object") {
      return;
    }
    if ("activityFolder" in saved && typeof saved.activityFolder === "string") {
      this.#activityFolder = saved.activityFolder;
    }
  }

  get activityFolder(): string {
    return this.#activityFolder;
  }

  set activityFolder(folderPath: string) {
    if (folderPath === this.#activityFolder) {
      return;
    }
    this.#activityFolder = folderPath;
    for (const listener of this.#listeners) {
      listener();
    }
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  };

  readonly getSnapshot = (): string => this.#activityFolder;

  toData(): SettingsData {
    return { activityFolder: this.#activityFolder };
  }
}
