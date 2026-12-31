import type { App } from "obsidian";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import { ensureWorkoutNote } from "../../workout/obsidian/index.ts";

export const startWorkoutNote = async (
  app: App,
  folder: string,
  date: IsoDate,
): Promise<void> => {
  const note = await ensureWorkoutNote(app, folder, date);
  await app.workspace.getLeaf("tab").openFile(note);
};
