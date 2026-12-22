import assert from "node:assert/strict";
import { test } from "node:test";
import { RepsCount } from "../../../src/domains/shared/reps-count.ts";

test("reps counts read whole counts and reject fractions, zero and blanks", () => {
  assert.equal(RepsCount.parse(8)?.value, 8);
  assert.equal(RepsCount.parse("12")?.value, 12);
  assert.equal(RepsCount.parse(1)?.value, 1);
  assert.equal(RepsCount.parse(0), undefined);
  assert.equal(RepsCount.parse(-3), undefined);
  assert.equal(RepsCount.parse(8.5), undefined);
  assert.equal(RepsCount.parse("8.5"), undefined);
  assert.equal(RepsCount.parse(""), undefined);
  assert.equal(RepsCount.parse(undefined), undefined);
  assert.equal(RepsCount.parse("eight"), undefined);
});

test("reps count construction throws for a value outside the invariant", () => {
  assert.throws(
    () => RepsCount.of(0),
    new RangeError("0 is not a positive reps count"),
  );
  assert.throws(
    () => RepsCount.of(2.5),
    new RangeError("2.5 is not a positive reps count"),
  );
  assert.throws(
    () => RepsCount.of(Number.NaN),
    new RangeError("NaN is not a positive reps count"),
  );
  assert.equal(RepsCount.of(5).value, 5);
});
