import assert from "node:assert/strict";
import { test } from "node:test";
import { Weight } from "../../../src/domains/shared/weight.ts";

test("weights read kilograms and reject zero, blanks and non-numbers", () => {
  assert.equal(Weight.parse(20)?.kilograms, 20);
  assert.equal(Weight.parse("2.5")?.kilograms, 2.5);
  assert.equal(Weight.parse(0), undefined);
  assert.equal(Weight.parse(-20), undefined);
  assert.equal(Weight.parse(""), undefined);
  assert.equal(Weight.parse(undefined), undefined);
  assert.equal(Weight.parse("heavy"), undefined);
  assert.equal(Weight.parse(Number.POSITIVE_INFINITY), undefined);
});

test("weight construction throws for a value outside the invariant", () => {
  assert.throws(() => Weight.of(0), new RangeError("0 is not a positive weight"));
  assert.throws(
    () => Weight.of(Number.NaN),
    new RangeError("NaN is not a positive weight"),
  );
  assert.equal(Weight.of(2.5).kilograms, 2.5);
});
