import type { Plugin } from "obsidian";
import { mount, unmount } from "svelte";
import { writable } from "svelte/store";
import { IsoDate } from "../domains/shared/iso-date.ts";
import { registerNotePanel } from "../obsidian/note-panels.ts";
import { frontmatterOf } from "../obsidian/vault-notes.ts";
import {
  type Activity,
  activityForAttendance,
  type ActivityAttendanceStatus,
  logAttendance,
  returnToPlanned,
} from "./core/index.ts";
import {
  activityOfAttendanceType,
  readAttendanceNote,
  saveActivityStatusTo,
} from "./obsidian/index.ts";
import {
  AttendanceLogger,
  type AttendanceLoggerView,
  attendanceViewOf,
} from "./ui/index.ts";

type ActivityFolder = {
  readonly getSnapshot: () => string;
  readonly subscribe: (refresh: () => void) => () => void;
};

export const registerAttendanceNoteLogger = (
  plugin: Plugin,
  folder: ActivityFolder,
): void => {
  const { app } = plugin;
  registerNotePanel(
    plugin,
    file => activityOfAttendanceType(frontmatterOf(app, file).type),
    (file, target) => {
      const read = (): AttendanceLoggerView => {
        const note = readAttendanceNote(app, file, folder.getSnapshot());
        switch (note.kind) {
          case "attendance": {
            const session = activityForAttendance(note.activity, IsoDate.today());
            return { ...attendanceViewOf(session), session };
          }
          case "missing-date":
            return {
              kind: "unavailable",
              message: "Add a date property in YYYY-MM-DD format to log attendance.",
            };
          case "invalid-status":
            return {
              kind: "unavailable",
              message: "Set status to planned, attended, or skipped to log attendance.",
            };
          case "unrelated":
            return {
              kind: "unavailable",
              message: "This note no longer has an attendance type.",
            };
        }
      };
      const view = writable(read());
      const refresh = () => view.set(read());
      const stopWatchingSettings = folder.subscribe(refresh);
      const save = saveActivityStatusTo(app, file);
      const onSave = async (activity: Activity, status: ActivityAttendanceStatus) => {
        const session = activityForAttendance(activity, IsoDate.today());
        if (status === "planned") {
          if (session.day !== "today") {
            refresh();
            throw new Error("Only today's sessions can return to planned.");
          }
          await returnToPlanned(session, save);
          return;
        }
        if (session.day === "future") {
          refresh();
          throw new Error("This session is not due yet.");
        }
        await logAttendance(session, status, save);
      };
      const logger = mount(AttendanceLogger, { target, props: { view, onSave } });
      return {
        refresh,
        destroy: () => {
          stopWatchingSettings();
          void unmount(logger);
        },
      };
    },
  );
};
