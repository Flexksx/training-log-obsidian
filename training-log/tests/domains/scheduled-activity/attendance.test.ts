import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import {
  type Activity,
  activityForAttendance,
  logActivityAttended,
  logActivityPlanned,
  logActivitySkipped,
  parseActivityName,
  planActivity,
} from "../../../src/scheduled-activity/core/domain/activity.ts";
import {
  logAttendance,
  type PastActivity,
  returnToPlanned,
  type TodaysActivity,
} from "../../../src/scheduled-activity/core/index.ts";
import { attendanceNoteText } from "../../../src/scheduled-activity/obsidian/frontmatter.ts";

const capoeira = parseActivityName("Capoeira");
assert.ok(capoeira);
const today = IsoDate.of("2026-10-22");

type ExpectNever<Unexpected extends never> = Unexpected;

export type AttendanceUseCaseContracts = [
  ExpectNever<
    Exclude<Parameters<typeof logAttendance>[0], PastActivity | TodaysActivity>
  >,
  ExpectNever<Exclude<Parameters<typeof returnToPlanned>[0], TodaysActivity>>,
];

export type ActivityTransitionContracts = [
  ExpectNever<
    Exclude<Parameters<typeof logActivityAttended>[0], PastActivity | TodaysActivity>
  >,
  ExpectNever<
    Exclude<Parameters<typeof logActivitySkipped>[0], PastActivity | TodaysActivity>
  >,
  ExpectNever<Exclude<Parameters<typeof logActivityPlanned>[0], TodaysActivity>>,
];

test("activities fall into past, today, and future relative to the attendance date", () => {
  const past = planActivity(capoeira, today.addDays(-1));
  const current = planActivity(capoeira, today);
  const future = planActivity(capoeira, today.addDays(1));

  const sessions = [past, current, future].map(activity =>
    activityForAttendance(activity, today),
  );

  assert.deepEqual(
    sessions.map(({ day }) => day),
    ["past", "today", "future"],
  );
});

test("marking an activity attended writes only its identity and status", async () => {
  const session = activityForAttendance(planActivity(capoeira, today), today);
  assert.equal(session.day, "today");
  let note: string | undefined;

  await logAttendance(session, "attended", async attendance => {
    assert.ok(attendance.status === "attended");
    note = attendanceNoteText(attendance);
  });

  assert.equal(
    note,
    "---\ntype: training-schedule-capoeira\ndate: 2026-10-22\nstatus: attended\n---\n",
  );
});

test("a past attended activity can be corrected to skipped", async () => {
  const date = today.addDays(-1);
  const session = activityForAttendance(
    { name: capoeira, date, status: "attended" },
    today,
  );
  assert.equal(session.day, "past");
  let saved: Activity | undefined;

  await logAttendance(session, "skipped", async activity => {
    saved = activity;
  });

  assert.deepEqual(saved, { name: capoeira, date, status: "skipped" });
});

test("today's skipped activity can return to planned", async () => {
  const planned = planActivity(capoeira, today);
  const session = activityForAttendance({ ...planned, status: "skipped" }, today);
  assert.equal(session.day, "today");
  let saved: Activity | undefined;

  await returnToPlanned(session, async activity => {
    saved = activity;
  });

  assert.deepEqual(saved, planned);
});
