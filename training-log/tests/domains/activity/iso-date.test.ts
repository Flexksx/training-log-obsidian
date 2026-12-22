import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addDays,
  isIsoDate,
  isoDateOf,
  weekStart,
} from "../../../src/domains/activity/iso-date.ts";

test("only real calendar days count as dates", () => {
  assert.equal(isIsoDate("2026-10-21"), true);
  assert.equal(isIsoDate("2026-02-31"), false);
  assert.equal(isIsoDate("2026-13-01"), false);
  assert.equal(isIsoDate("2026-1-1"), false);
  assert.equal(isIsoDate("Workout"), false);
});

test("a date comes from the first value that holds one", () => {
  assert.equal(isoDateOf("2026-10-21T18:30", "whatever"), "2026-10-21");
  assert.equal(isoDateOf(undefined, "2026-10-21 Capoeira"), "2026-10-21");
  assert.equal(isoDateOf("2026-02-31", "no date"), undefined);
});

test("weeks still start on Monday", () => {
  assert.equal(weekStart("2026-10-22"), "2026-10-19");
  assert.equal(addDays("2026-10-19", 7), "2026-10-26");
});
