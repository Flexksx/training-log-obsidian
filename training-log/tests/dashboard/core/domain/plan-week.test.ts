import assert from "node:assert/strict";
import { test } from "node:test";
import { planRows } from "../../../../src/dashboard/core/domain/plan-week.ts";
import type { AttendanceRecord } from "../../../../src/dashboard/core/domain/records.ts";
import { IsoDate } from "../../../../src/domains/shared/iso-date.ts";
import {
  parseActivityName,
  planActivity,
} from "../../../../src/scheduled-activity/core/domain/activity.ts";

const TODAY = IsoDate.of("2026-10-22");
const CAPOEIRA = parseActivityName("Capoeira");
assert.ok(CAPOEIRA);

const plannedOn = (date: IsoDate) => planActivity(CAPOEIRA, date);

const attended = (date: IsoDate, notePath: string): AttendanceRecord => ({
  notePath,
  attendance: {
    status: "attended",
    date,
    name: CAPOEIRA,
  },
});

const skipped: AttendanceRecord = {
  notePath: "skipped.md",
  attendance: {
    status: "skipped",
    date: IsoDate.of("2026-10-21"),
    name: CAPOEIRA,
  },
};

test("each planned day is attended, skipped, due or upcoming", () => {
  const rows = planRows(
    ["2026-10-19", "2026-10-21", "2026-10-22", "2026-10-23"]
      .map(IsoDate.of)
      .map(date => plannedOn(date)),
    [attended(IsoDate.of("2026-10-19"), "attended.md"), skipped],
    TODAY,
  );

  assert.deepEqual(
    rows.map(row => row.state),
    ["attended", "skipped", "due", "upcoming"],
  );
});

test("an attended or skipped row exposes the note it belongs to", () => {
  const [doneRow, skippedRow] = planRows(
    [plannedOn(IsoDate.of("2026-10-19")), plannedOn(IsoDate.of("2026-10-21"))],
    [attended(IsoDate.of("2026-10-19"), "attended.md"), skipped],
    TODAY,
  );

  assert.ok(doneRow?.state === "attended");
  assert.ok(skippedRow?.state === "skipped");
  assert.equal(doneRow.notePath, "attended.md");
  assert.equal(skippedRow.notePath, "skipped.md");
});
