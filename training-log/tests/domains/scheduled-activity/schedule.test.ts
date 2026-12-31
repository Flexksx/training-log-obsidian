import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import {
  plannedActivities,
  type Schedule,
} from "../../../src/scheduled-activity/core/domain/schedule.ts";
import { Weekday } from "../../../src/scheduled-activity/core/domain/weekday.ts";
import {
  parseWeekdays,
  scheduleOf,
} from "../../../src/scheduled-activity/obsidian/frontmatter.ts";

const named = (weekdays: ReturnType<typeof parseWeekdays>) =>
  weekdays.map(weekday => weekday.name);

const scheduleNote = (activity: string, weekdays: string): Schedule => {
  const schedule = scheduleOf({ type: "training-schedule", activity, weekdays });
  assert.ok(schedule);
  return schedule;
};

test("weekdays read names, YAML lists, short and long forms", () => {
  assert.deepEqual(named(parseWeekdays("Mon, Wed, Fri")), ["mon", "wed", "fri"]);
  assert.deepEqual(named(parseWeekdays(["Monday", "sun"])), ["mon", "sun"]);
  assert.deepEqual(named(parseWeekdays("Wed, Mon, Mon")), ["mon", "wed"]);
  assert.deepEqual(named(parseWeekdays(undefined)), []);
  assert.deepEqual(named(parseWeekdays("someday")), []);
  assert.ok(Weekday.parse("Monday")?.equals(Weekday.at(0)));
});

test("matching weekdays yield dated activities in the planned state", () => {
  const planned = plannedActivities(
    [
      scheduleNote("Capoeira", "mon, wed, fri"),
      scheduleNote("Open Water Swimming", "tue"),
    ],
    IsoDate.of("2026-10-19"),
    IsoDate.of("2026-10-25"),
  );

  assert.deepEqual(
    planned.map(({ date, name, status }) => [date.value, name, status]),
    [
      ["2026-10-19", "Capoeira", "planned"],
      ["2026-10-20", "Open Water Swimming", "planned"],
      ["2026-10-21", "Capoeira", "planned"],
      ["2026-10-23", "Capoeira", "planned"],
    ],
  );
});

test("two activities on one day are both planned, and the range trims the week", () => {
  const planned = plannedActivities(
    [scheduleNote("Gym", "wed"), scheduleNote("capoeira", "wed")],
    IsoDate.of("2026-10-20"),
    IsoDate.of("2026-10-22"),
  );

  assert.deepEqual(
    planned.map(({ name }) => name),
    ["capoeira", "Gym"],
  );
  assert.deepEqual(
    planned.map(visit => visit.date.value),
    ["2026-10-21", "2026-10-21"],
  );
});

test("overlapping schedules for one activity produce one planned activity", () => {
  const date = IsoDate.of("2026-10-21");
  const planned = plannedActivities(
    [
      scheduleNote("Open Water Swimming", "wed"),
      scheduleNote("open-water-swimming", "wed"),
    ],
    date,
    date,
  );

  assert.deepEqual(
    planned.map(({ name }) => name),
    ["Open Water Swimming"],
  );
});
