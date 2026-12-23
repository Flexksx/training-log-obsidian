import assert from "node:assert/strict";
import { test } from "node:test";
import { planRows } from "../../src/app/dashboard/plan-week.ts";
import { CAPOEIRA } from "../../src/domains/activity/activities.ts";
import { Kilocalories } from "../../src/domains/activity/kilocalories.ts";
import type { FieldType, PlannedVisit } from "../../src/domains/activity/schedule.ts";
import { type Skip, Visit } from "../../src/domains/activity/visit.ts";
import { Duration } from "../../src/domains/shared/duration.ts";
import { IsoDate } from "../../src/domains/shared/iso-date.ts";

const TODAY = IsoDate.of("2026-10-22");
const FIELDS: FieldType[] = ["duration", "kcal"];

const plannedOn = (date: IsoDate, fields: FieldType[] = FIELDS): PlannedVisit => ({
  date,
  activity: CAPOEIRA,
  fields,
});

const attended = (
  date: IsoDate,
  notePath: string,
  duration = "1h 30m",
  kcal = 400,
): Visit =>
  Visit.of({
    date,
    activity: CAPOEIRA,
    notePath,
    duration: Duration.parse(duration),
    kilocalories: Kilocalories.parse(kcal),
  });

test("each planned day is attended, skipped, due or upcoming", () => {
  const visits: Visit[] = [attended(IsoDate.of("2026-10-19"), "attended.md")];
  const skips: Skip[] = [
    {
      date: IsoDate.of("2026-10-21"),
      activity: CAPOEIRA,
      notePath: "skipped.md",
    },
  ];
  const rows = planRows(
    ["2026-10-19", "2026-10-21", "2026-10-22", "2026-10-23"]
      .map(IsoDate.of)
      .map(date => plannedOn(date)),
    visits,
    skips,
    TODAY,
  );

  assert.deepEqual(
    rows.map(row => row.state),
    ["done", "skipped", "due", "upcoming"],
  );
});

test("an attended or skipped row exposes the note it belongs to", () => {
  const visits: Visit[] = [attended(IsoDate.of("2026-10-19"), "attended.md")];
  const skips: Skip[] = [
    {
      date: IsoDate.of("2026-10-21"),
      activity: CAPOEIRA,
      notePath: "skipped.md",
    },
  ];
  const [doneRow, skippedRow] = planRows(
    [plannedOn(IsoDate.of("2026-10-19")), plannedOn(IsoDate.of("2026-10-21"))],
    visits,
    skips,
    TODAY,
  );

  assert.ok(doneRow?.state === "done");
  assert.ok(skippedRow?.state === "skipped");
  assert.equal(doneRow.notePath, "attended.md");
  assert.equal(skippedRow.notePath, "skipped.md");
});

test("a row records only the properties its schedule declares", () => {
  const visits: Visit[] = [attended(IsoDate.of("2026-10-19"), "attended.md")];
  const withAllFields = planRows(
    [plannedOn(IsoDate.of("2026-10-19"))],
    visits,
    [],
    TODAY,
  )[0];
  const durationOnly = planRows(
    [plannedOn(IsoDate.of("2026-10-19"), ["duration"])],
    visits,
    [],
    TODAY,
  )[0];
  const noFields = planRows(
    [plannedOn(IsoDate.of("2026-10-19"), [])],
    visits,
    [],
    TODAY,
  )[0];

  assert.ok(withAllFields?.state === "done");
  assert.ok(durationOnly?.state === "done");
  assert.ok(noFields?.state === "done");
  assert.equal(withAllFields.recorded, "1h 30m · 400 kcal");
  assert.equal(durationOnly.recorded, "1h 30m");
  assert.equal(noFields.recorded, "");
});
