import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import { parseActivityName } from "../../../src/scheduled-activity/core/domain/activity.ts";
import {
  type ActivityAttendanceStatus,
  activityForAttendance,
} from "../../../src/scheduled-activity/core/index.ts";
import { attendanceViewOf } from "../../../src/scheduled-activity/ui/attendance-view.ts";

const name = parseActivityName("Capoeira");
assert.ok(name);
const today = IsoDate.of("2026-10-22");
const past = today.addDays(-1);
const future = today.addDays(1);

const editableCases = [
  [past, "planned", ["attended", "skipped"]],
  [past, "attended", ["skipped"]],
  [past, "skipped", ["attended"]],
  [today, "planned", ["attended", "skipped"]],
  [today, "attended", ["skipped", "planned"]],
  [today, "skipped", ["attended", "planned"]],
] as const satisfies readonly [
  IsoDate,
  ActivityAttendanceStatus,
  readonly ActivityAttendanceStatus[],
][];

for (const [date, status, expectedActions] of editableCases) {
  test(`attendance actions for ${date.value} (${status})`, () => {
    const session = activityForAttendance({ name, date, status }, today);

    const view = attendanceViewOf(session);

    assert.equal(view.kind, "editable");
    assert.deepEqual(
      view.actions.map(action => action.status),
      expectedActions,
    );
  });
}

const statuses = ["planned", "attended", "skipped"] as const;

for (const status of statuses) {
  test(`future attendance is read-only (${status})`, () => {
    const session = activityForAttendance({ name, date: future, status }, today);

    const view = attendanceViewOf(session);

    assert.equal(view.kind, "read-only");
    assert.ok(view.hint);
  });
}
