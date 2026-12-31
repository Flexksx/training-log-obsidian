import assert from "node:assert/strict";
import { test } from "node:test";
import { Weekday } from "../../../src/scheduled-activity/core/domain/weekday.ts";
import {
  parseWeekdays,
  scheduleOf,
} from "../../../src/scheduled-activity/obsidian/frontmatter.ts";

const named = (weekdays: readonly Weekday[]) => weekdays.map(weekday => weekday.name);

test("weekdays read names, YAML lists, short and long forms", () => {
  assert.deepEqual(named(parseWeekdays("Mon, Wed, Fri")), ["mon", "wed", "fri"]);
  assert.deepEqual(named(parseWeekdays(["Monday", "sun"])), ["mon", "sun"]);
  assert.deepEqual(named(parseWeekdays("Wed, Mon, Mon")), ["mon", "wed"]);
  assert.deepEqual(named(parseWeekdays(undefined)), []);
  assert.deepEqual(named(parseWeekdays("someday")), []);
  assert.ok(Weekday.parse("Monday")?.equals(Weekday.at(0)));
});

test("a schedule note yields its activity name and weekdays", () => {
  const schedule = scheduleOf({
    type: "training-schedule",
    activity: "Capoeira",
    weekdays: "Mon, Wed",
  });

  assert.ok(schedule);
  assert.equal(schedule.activityName, "Capoeira");
  assert.deepEqual(named(schedule.weekdays), ["mon", "wed"]);
});
