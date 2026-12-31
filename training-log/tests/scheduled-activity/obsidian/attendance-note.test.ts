import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import {
  attendanceNoteOf,
  attendanceNoteText,
  writeAttendanceStatus,
} from "../../../src/scheduled-activity/obsidian/frontmatter.ts";

const type = "training-schedule-capoeira";
const date = IsoDate.of("2026-10-22");

test("an attendance note without a status is planned even without a schedule", () => {
  const note = attendanceNoteOf({ type }, "2026-10-22 Capoeira");

  assert.deepEqual(note, {
    kind: "attendance",
    activity: { name: "Capoeira", date, status: "planned" },
  });
});

test("an attendance note uses its date property and recorded status", () => {
  const note = attendanceNoteOf(
    { type, date: date.value, status: "skipped" },
    "2026-10-23 Capoeira",
  );

  assert.deepEqual(note, {
    kind: "attendance",
    activity: { name: "Capoeira", date, status: "skipped" },
  });
});

test("attendance note parsing distinguishes schedule definitions from undated notes", () => {
  const schedule = attendanceNoteOf({ type: "training-schedule" }, "Capoeira");
  const undated = attendanceNoteOf({ type }, "Capoeira");

  assert.deepEqual(schedule, { kind: "unrelated" });
  assert.deepEqual(undated, { kind: "missing-date" });
});

test("an unrecognized status does not silently turn into planned", () => {
  const note = attendanceNoteOf({ type, date: date.value, status: "cancelled" }, "");

  assert.deepEqual(note, { kind: "invalid-status" });
});

test("saving attendance changes only status on a matching note", () => {
  const note = attendanceNoteOf({ type, date: date.value }, "");
  assert.equal(note.kind, "attendance");
  const frontmatter = { type, date: date.value, location: "Studio" };

  writeAttendanceStatus(frontmatter, "Capoeira", {
    ...note.activity,
    status: "attended",
  });

  assert.deepEqual(frontmatter, {
    type,
    date: date.value,
    location: "Studio",
    status: "attended",
  });
});

test("saving attendance rejects a note whose date changed", () => {
  const note = attendanceNoteOf({ type, date: date.value }, "");
  assert.equal(note.kind, "attendance");
  const frontmatter = { type, date: date.addDays(1).value };

  assert.throws(() => writeAttendanceStatus(frontmatter, "Capoeira", note.activity), {
    name: "Error",
    message: /no longer matches/,
  });
  assert.deepEqual(frontmatter, { type, date: "2026-10-23" });
});

test("an attendance note serializes its type, date and status", () => {
  const note = attendanceNoteOf({ type, date: date.value, status: "attended" }, "");
  assert.ok(note.kind === "attendance");
  assert.ok(note.activity.status === "attended");

  assert.equal(
    attendanceNoteText(note.activity),
    "---\ntype: training-schedule-capoeira\ndate: 2026-10-22\nstatus: attended\n---\n",
  );
});
