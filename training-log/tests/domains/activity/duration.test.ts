import assert from "node:assert/strict";
import { test } from "node:test";
import { Duration } from "../../../src/domains/activity/duration.ts";

test("durations read the watch format, plain minutes and empty values", () => {
  assert.equal(Duration.parse("1h 50m")?.seconds, 6600);
  assert.equal(Duration.parse("53m 30s")?.seconds, 3210);
  assert.equal(Duration.parse(45)?.seconds, 2700);
  assert.equal(Duration.parse(""), undefined);
  assert.equal(Duration.parse("no time"), undefined);
  assert.equal(Duration.parse(0), undefined);
});

test("durations format as hours and minutes and total without gaps", () => {
  assert.equal(Duration.parse("1h 30m")?.format(), "1h 30m");
  assert.equal(Duration.parse(45)?.format(), "45m");
  assert.equal(Duration.total([Duration.parse(30), undefined]).format(), "30m");
  assert.equal(
    Duration.total([Duration.parse("1h"), Duration.parse(30)]).format(),
    "1h 30m",
  );
  assert.equal(Duration.total([]).seconds, 0);
});
