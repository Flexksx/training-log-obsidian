import assert from "node:assert/strict";
import test from "node:test";
import { GYM } from "../../../src/domains/activity/activities.ts";
import { Kilocalories } from "../../../src/domains/activity/kilocalories.ts";
import {
  attend,
  editAttendance,
  plan,
  replan,
  skip,
} from "../../../src/domains/session/domain/scheduled-training-session.ts";
import { Duration } from "../../../src/domains/shared/duration.ts";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";

const planned = () => plan(IsoDate.of("2026-01-05"), GYM);

test("plan creates a planned session for the date and activity", () => {
  assert.deepEqual(plan(IsoDate.of("2026-01-05"), GYM), {
    kind: "scheduled-training",
    date: IsoDate.of("2026-01-05"),
    activity: GYM,
    status: "planned",
  });
});

test("attend moves a planned session to attended", () => {
  const result = attend(planned());

  assert.equal(result.status, "attended");
  assert.equal(result.date.value, "2026-01-05");
  assert.equal(result.activity, GYM);
});

test("attend records the duration and kilocalories", () => {
  const duration = Duration.parse("30m");
  const kilocalories = Kilocalories.parse(300);
  assert.ok(duration);
  assert.ok(kilocalories);

  const result = attend(planned(), { duration, kilocalories });

  assert.equal(result.duration, duration);
  assert.equal(result.kilocalories, kilocalories);
});

test("attend moves a skipped session back to attended", () => {
  const result = attend(skip(planned()));

  assert.equal(result.status, "attended");
});

test("skip moves a planned session to skipped", () => {
  const result = skip(planned());

  assert.equal(result.status, "skipped");
});

test("skip drops the attendance fields of an attended session", () => {
  const duration = Duration.parse("30m");
  const kilocalories = Kilocalories.parse(300);
  assert.ok(duration);
  assert.ok(kilocalories);

  const result = skip(attend(planned(), { duration, kilocalories }));

  assert.equal(result.status, "skipped");
  assert.equal("duration" in result, false);
  assert.equal("kilocalories" in result, false);
});

test("replan moves an attended session back to planned", () => {
  const result = replan(attend(planned()));

  assert.equal(result.status, "planned");
});

test("replan drops the attendance fields of an attended session", () => {
  const duration = Duration.parse("30m");
  const kilocalories = Kilocalories.parse(300);
  assert.ok(duration);
  assert.ok(kilocalories);

  const result = replan(attend(planned(), { duration, kilocalories }));

  assert.equal(result.status, "planned");
  assert.equal("duration" in result, false);
  assert.equal("kilocalories" in result, false);
});

test("replan moves a skipped session back to planned", () => {
  const result = replan(skip(planned()));

  assert.equal(result.status, "planned");
});

test("editAttendance updates the fields of an attended session", () => {
  const duration = Duration.parse("45m");
  const kilocalories = Kilocalories.parse(400);
  assert.ok(duration);
  assert.ok(kilocalories);

  const result = editAttendance(attend(planned()), { duration, kilocalories });

  assert.equal(result.status, "attended");
  assert.equal(result.duration, duration);
  assert.equal(result.kilocalories, kilocalories);
});

test("editAttendance keeps the field it does not update", () => {
  const duration = Duration.parse("30m");
  const kilocalories = Kilocalories.parse(300);
  assert.ok(duration);
  assert.ok(kilocalories);

  const attended = attend(planned(), { duration, kilocalories });
  const result = editAttendance(attended, { kilocalories: Kilocalories.parse(500) });

  assert.equal(result.duration, duration);
});

test("transitions leave the original session untouched", () => {
  const original = planned();

  attend(original, { duration: Duration.parse("30m") });

  assert.equal(original.status, "planned");
});

// @ts-expect-error attend accepts only a planned or skipped session
void attend(attend(planned()));
// @ts-expect-error skip accepts only a planned or attended session
void skip(skip(planned()));
// @ts-expect-error replan accepts only an attended or skipped session
void replan(planned());
// @ts-expect-error editAttendance accepts only an attended session
void editAttendance(planned(), {});
