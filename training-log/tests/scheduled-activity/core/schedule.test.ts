import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import { parseActivityName } from "../../../src/scheduled-activity/core/domain/activity.ts";
import {
  plannedActivities,
  type Schedule,
} from "../../../src/scheduled-activity/core/domain/schedule.ts";
import { Weekday } from "../../../src/scheduled-activity/core/domain/weekday.ts";

const weekdaysOf = (...names: readonly string[]): Weekday[] =>
  names.map(name => {
    const weekday = Weekday.parse(name);
    assert.ok(weekday);
    return weekday;
  });

const scheduleOfNote = (name: string, weekdays: readonly Weekday[]): Schedule => {
  const activityName = parseActivityName(name);
  assert.ok(activityName);
  return { activityName, weekdays };
};

test("matching weekdays yield dated activities in the planned state", () => {
  const planned = plannedActivities(
    [
      scheduleOfNote("Capoeira", weekdaysOf("mon", "wed", "fri")),
      scheduleOfNote("Open Water Swimming", weekdaysOf("tue")),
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
    [
      scheduleOfNote("Gym", weekdaysOf("wed")),
      scheduleOfNote("capoeira", weekdaysOf("wed")),
    ],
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
      scheduleOfNote("Open Water Swimming", weekdaysOf("wed")),
      scheduleOfNote("open-water-swimming", weekdaysOf("wed")),
    ],
    date,
    date,
  );

  assert.deepEqual(
    planned.map(({ name }) => name),
    ["Open Water Swimming"],
  );
});
