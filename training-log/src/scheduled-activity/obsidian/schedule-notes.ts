import { type App, normalizePath, type TFile } from "obsidian";
import { IsoDate } from "../../domains/shared/iso-date.ts";
import {
  frontmatterOf,
  MARKDOWN_EXTENSION,
  noteDate,
  notesIn,
} from "../../obsidian/vault-notes.ts";
import type { SaveActivityStatus } from "../core/application/ports.ts";
import {
  type Activity,
  activityKey,
  type RecordedActivity,
} from "../core/domain/activity.ts";
import type { Schedule } from "../core/domain/schedule.ts";
import {
  activityOfAttendanceType,
  attendanceNoteText,
  attendanceOf,
  attendanceType,
  scheduleOf,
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
    const name = activityOfAttendanceType(frontmatter.type);
    if (!name) {
      continue;
    }
    const attendance = attendanceOf(frontmatter, noteDate(app, file), name);
    if (!attendance) {
      continue;
    }
    const key = activityKey(attendance);
    if (attendanceNotes.has(key)) {
      throw new Error(`Multiple attendance notes for ${key}`);
    }
    attendanceNotes.set(key, { attendance, notePath: file.path });
  }
  return { schedules, attendanceNotes: [...attendanceNotes.values()] };
};

const findAttendanceNote = (app: App, folder: string, activity: Activity) => {
  const matches = notesIn(app, folder).filter(
    file =>
      frontmatterOf(app, file).type === attendanceType(activity.name) &&
      noteDate(app, file).equals(activity.date),
  );
  if (matches.length > 1) {
    throw new Error(`Multiple attendance notes for ${activityKey(activity)}`);
  }
  return matches[0];
};

const updateAttendanceNote = (app: App, note: TFile, activity: Activity) =>
  app.fileManager.processFrontMatter(note, (frontmatter: Record<string, unknown>) => {
    const date = IsoDate.firstOf(frontmatter.date, note.basename);
    if (
      frontmatter.type !== attendanceType(activity.name) ||
      !date?.equals(activity.date)
    ) {
      throw new Error(`${note.path} no longer matches ${activityKey(activity)}`);
    }
    frontmatter.status = activity.status;
  });

export const saveActivityStatusIn =
  (app: App, folder: string): SaveActivityStatus =>
  async activity => {
    const existing = findAttendanceNote(app, folder, activity);
    if (existing) {
      await updateAttendanceNote(app, existing, activity);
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
