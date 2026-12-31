import { type App, normalizePath, type TFile } from "obsidian";
import {
  ActivityFolderNotFoundError,
  findNoteDate,
  frontmatterOf,
  MARKDOWN_EXTENSION,
  notesIn,
} from "../../obsidian/vault-notes.ts";
import type { SaveActivityStatus } from "../core/application/ports.ts";
import {
  type Activity,
  activityKey,
  activityNameKey,
  type RecordedActivity,
} from "../core/domain/activity.ts";
import type { Schedule } from "../core/domain/schedule.ts";
import {
  type AttendanceNoteState,
  attendanceNoteOf,
  attendanceNoteText,
  attendanceType,
  scheduleOf,
  writeAttendanceStatus,
} from "./frontmatter.ts";

export type AttendanceNote = {
  readonly attendance: RecordedActivity;
  readonly notePath: string;
};

export const loadScheduledActivity = (app: App, folder: string) => {
  const schedules: Schedule[] = [];
  const attendanceNotes = new Map<string, AttendanceNote>();
  for (const file of notesIn(app, folder)) {
    const frontmatter = frontmatterOf(app, file);
    const schedule = scheduleOf(frontmatter);
    if (schedule) {
      schedules.push(schedule);
      continue;
    }
    const note = attendanceNoteOf(frontmatter, file.basename);
    if (note.kind !== "attendance" || note.activity.status === "planned") {
      continue;
    }
    const attendance = note.activity;
    const key = activityKey(attendance);
    if (attendanceNotes.has(key)) {
      throw new Error(`Multiple attendance notes for ${key}`);
    }
    attendanceNotes.set(key, { attendance, notePath: file.path });
  }
  return { schedules, attendanceNotes: [...attendanceNotes.values()] };
};

const scheduleNameFor = (app: App, folder: string, activity: Activity) => {
  try {
    const key = activityNameKey(activity.name);
    for (const file of notesIn(app, folder)) {
      const schedule = scheduleOf(frontmatterOf(app, file));
      if (schedule && activityNameKey(schedule.activityName) === key) {
        return schedule.activityName;
      }
    }
    return undefined;
  } catch (error) {
    if (!(error instanceof ActivityFolderNotFoundError)) {
      throw error;
    }
    return undefined;
  }
};

export const readAttendanceNote = (
  app: App,
  file: TFile,
  folder: string,
): AttendanceNoteState => {
  const note = attendanceNoteOf(frontmatterOf(app, file), file.basename);
  if (note.kind !== "attendance") {
    return note;
  }
  const name = scheduleNameFor(app, folder, note.activity) ?? note.activity.name;
  return { kind: "attendance", activity: { ...note.activity, name } };
};

const findAttendanceNote = (app: App, folder: string, activity: Activity) => {
  const matches = notesIn(app, folder).filter(
    file =>
      frontmatterOf(app, file).type === attendanceType(activity.name) &&
      findNoteDate(app, file)?.equals(activity.date),
  );
  if (matches.length > 1) {
    throw new Error(`Multiple attendance notes for ${activityKey(activity)}`);
  }
  return matches[0];
};

export const saveActivityStatusTo =
  (app: App, file: TFile): SaveActivityStatus =>
  activity =>
    app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
      writeAttendanceStatus(frontmatter, file.basename, activity);
    });

export const saveActivityStatusIn =
  (app: App, folder: string): SaveActivityStatus =>
  async activity => {
    const existing = findAttendanceNote(app, folder, activity);
    if (existing) {
      await saveActivityStatusTo(app, existing)(activity);
      return;
    }
    if (activity.status === "planned") {
      return;
    }
    const path = normalizePath(
      `${folder}/${activity.date.value} ${activity.name} Attendance.${MARKDOWN_EXTENSION}`,
    );
    await app.vault.create(path, attendanceNoteText(activity));
  };
