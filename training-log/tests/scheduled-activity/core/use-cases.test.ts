import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";
import type { SaveActivityStatus } from "../../../src/scheduled-activity/core/application/ports.ts";
import {
  parseActivityName,
  planActivity,
} from "../../../src/scheduled-activity/core/domain/activity.ts";
import {
  type Activity,
  changeAttendance,
} from "../../../src/scheduled-activity/core/index.ts";

const TODAY = IsoDate.of("2026-10-22");
const YESTERDAY = IsoDate.of("2026-10-21");
const TOMORROW = IsoDate.of("2026-10-23");
const CAPOEIRA = parseActivityName("Capoeira");
assert.ok(CAPOEIRA);

const attendedOn = (date: IsoDate): Activity => ({
  name: CAPOEIRA,
  date,
  status: "attended",
});

const skippedOn = (date: IsoDate): Activity => ({
  name: CAPOEIRA,
  date,
  status: "skipped",
});

const recording = () => {
  const saved: Activity[] = [];
  const save: SaveActivityStatus = async activity => {
    saved.push(activity);
  };
  return { saved, save };
};

test("a future activity rejects any attendance choice", async () => {
  const { saved, save } = recording();
  const result = await changeAttendance(
    planActivity(CAPOEIRA, TOMORROW),
    "attended",
    save,
    TODAY,
  );

  assert.deepEqual(result, {
    kind: "rejected",
    reason: "This session is not due yet.",
  });
  assert.equal(saved.length, 0);
});

test("a planned activity before today cannot return to planned", async () => {
  const { saved, save } = recording();
  const result = await changeAttendance(
    planActivity(CAPOEIRA, YESTERDAY),
    "planned",
    save,
    TODAY,
  );

  assert.deepEqual(result, {
    kind: "rejected",
    reason: "Only today's sessions can return to planned.",
  });
  assert.equal(saved.length, 0);
});

test("a planned activity on today saves the chosen status", async () => {
  const { saved, save } = recording();
  const result = await changeAttendance(
    planActivity(CAPOEIRA, TODAY),
    "attended",
    save,
    TODAY,
  );

  assert.deepEqual(result, { kind: "saved" });
  assert.deepEqual(saved, [{ name: CAPOEIRA, date: TODAY, status: "attended" }]);
});

test("a planned activity before today can be marked attended", async () => {
  const { saved, save } = recording();
  const result = await changeAttendance(
    planActivity(CAPOEIRA, YESTERDAY),
    "attended",
    save,
    TODAY,
  );

  assert.deepEqual(result, { kind: "saved" });
  assert.deepEqual(saved, [{ name: CAPOEIRA, date: YESTERDAY, status: "attended" }]);
});

test("an activity attended today returns to planned", async () => {
  const { saved, save } = recording();
  const result = await changeAttendance(attendedOn(TODAY), "planned", save, TODAY);

  assert.deepEqual(result, { kind: "saved" });
  assert.deepEqual(saved, [{ name: CAPOEIRA, date: TODAY, status: "planned" }]);
});

test("a skipped activity today can be marked attended", async () => {
  const { saved, save } = recording();
  const result = await changeAttendance(skippedOn(TODAY), "attended", save, TODAY);

  assert.deepEqual(result, { kind: "saved" });
  assert.deepEqual(saved, [{ name: CAPOEIRA, date: TODAY, status: "attended" }]);
});

test("a save failure propagates instead of reporting a rejected change", async () => {
  const failure = new Error("vault is read-only");
  const save: SaveActivityStatus = () => Promise.reject(failure);

  await assert.rejects(
    changeAttendance(planActivity(CAPOEIRA, TODAY), "attended", save, TODAY),
    failure,
  );
});
