import assert from "node:assert/strict";
import { test } from "node:test";
import { TimedSetDuration } from "../../../src/domains/shared/timed-set-duration.ts";

test("timed set duration normalizes to minutes and seconds", () => {
  const duration = TimedSetDuration.of(0, 120);
  assert.equal(duration?.minutes, 2);
  assert.equal(duration?.seconds, 0);

  const mixed = TimedSetDuration.of(1, 90);
  assert.equal(mixed?.minutes, 2);
  assert.equal(mixed?.seconds, 30);
});

test("timed set duration rejects negative, non-finite and empty durations", () => {
  assert.equal(TimedSetDuration.of(0, 0), undefined);
  assert.equal(TimedSetDuration.of(-1, 30), undefined);
  assert.equal(TimedSetDuration.of(1, -30), undefined);
  assert.equal(TimedSetDuration.of(Number.NaN, 30), undefined);
  assert.equal(TimedSetDuration.of(1, Number.POSITIVE_INFINITY), undefined);
});

test("timed set duration converts to a domain duration", () => {
  assert.equal(TimedSetDuration.of(1, 30)?.toDuration().seconds, 90);
  assert.equal(TimedSetDuration.of(0, 61.25)?.toDuration().seconds, 61.25);
});
