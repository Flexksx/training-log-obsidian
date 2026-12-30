import {
  type App,
  type FrontMatterCache,
  normalizePath,
  TFile,
  TFolder,
  Vault,
} from "obsidian";
import { parseSessionStatus } from "../domains/activity/visit.ts";
import { IsoDate } from "../domains/shared/iso-date.ts";

export const MARKDOWN_EXTENSION = "md";

export class ActivityFolderNotFoundError extends Error {
  constructor(folderPath: string) {
    super(
      `The activity folder "${folderPath}" does not exist. Change it in the Training Log settings.`,
    );
  }
}

export class NoteDateError extends Error {
  constructor(notePath: string) {
    super(
      `${notePath} has no "date" property and its name does not start with YYYY-MM-DD`,
    );
  }
}

export const frontmatterOf = (app: App, file: TFile): FrontMatterCache =>
  app.metadataCache.getFileCache(file)?.frontmatter ?? {};

export const isSkipped = (frontmatter: FrontMatterCache): boolean =>
  parseSessionStatus(frontmatter.status) === "skipped";

export const notesIn = (app: App, folderPath: string): TFile[] => {
  const folder = app.vault.getAbstractFileByPath(normalizePath(folderPath));
  if (!(folder instanceof TFolder)) {
    throw new ActivityFolderNotFoundError(folderPath);
  }
  const notes: TFile[] = [];
  Vault.recurseChildren(folder, file => {
    if (file instanceof TFile && file.extension === MARKDOWN_EXTENSION) {
      notes.push(file);
    }
  });
  return notes;
};

export const findNoteDate = (app: App, file: TFile): IsoDate | undefined =>
  IsoDate.firstOf(frontmatterOf(app, file).date, file.basename);

export const noteDate = (app: App, file: TFile): IsoDate => {
  const date = findNoteDate(app, file);
  if (!date) {
    throw new NoteDateError(file.path);
  }
  return date;
};
