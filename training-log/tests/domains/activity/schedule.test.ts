import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Activity,
  CAPOEIRA,
  GYM,
} from "../../../src/domains/activity/activities.ts";
import {
  parseFields,
  parseWeekdays,
  Schedule,
  ScheduleEntry,
} from "../../../src/domains/activity/schedule.ts";
import { Weekday } from "../../../src/domains/activity/weekday.ts";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";

const named = (weekdays: ReturnType<typeof parseWeekdays>) =>
  weekdays.map(weekday => weekday.name);

const entryOf = (
  activity: Activity,
  weekdays: string,
  fields: string,
): ScheduleEntry => {
  const entry = ScheduleEntry.of(
    activity,
    parseWeekdays(weekdays),
    parseFields(fields),
  );
  assert.ok(entry);
  return entry;
};

test("weekdays read names, YAML lists, short and long forms", () => {
  assert.deepEqual(named(parseWeekdays("Mon, Wed, Fri")), ["mon", "wed", "fri"]);
  assert.deepEqual(named(parseWeekdays(["Monday", "sun"])), ["mon", "sun"]);
  assert.deepEqual(named(parseWeekdays("Wed, Mon, Mon")), ["mon", "wed"]);
  assert.deepEqual(named(parseWeekdays(undefined)), []);
  assert.deepEqual(named(parseWeekdays("someday")), []);
  assert.ok(Weekday.parse("Monday")?.equals(Weekday.at(0)));
});

test("fields keep only the properties the plugin records", () => {
  assert.deepEqual(parseFields("duration, kcal"), ["duration", "kcal"]);
  assert.deepEqual(parseFields(["kcal", "sets"]), ["kcal"]);
  assert.deepEqual(parseFields(undefined), []);
});

test("planned visits follow the weekdays inside the range", () => {
  const planned = Schedule.of([
    entryOf(CAPOEIRA, "mon, wed, fri", "duration"),
    entryOf(GYM, "tue", ""),
  ]).plannedVisits(IsoDate.of("2026-10-19"), IsoDate.of("2026-10-25"));

  assert.deepEqual(
    planned.map(visit => [visit.date.value, visit.activity.key]),
    [
      ["2026-10-19", "capoeira"],
      ["2026-10-20", "gym"],
      ["2026-10-21", "capoeira"],
      ["2026-10-23", "capoeira"],
    ],
  );
  assert.deepEqual(planned[0]?.fields, ["duration"]);
});

test("two activities on one day are both planned, and the range trims the week", () => {
  const planned = Schedule.of([
    entryOf(CAPOEIRA, "wed", ""),
    entryOf(GYM, "wed", "duration, kcal"),
  ]).plannedVisits(IsoDate.of("2026-10-20"), IsoDate.of("2026-10-22"));

  assert.deepEqual(
    planned.map(visit => visit.activity.key),
    ["capoeira", "gym"],
  );
  assert.deepEqual(
    planned.map(visit => visit.date.value),
    ["2026-10-21", "2026-10-21"],
  );
});
