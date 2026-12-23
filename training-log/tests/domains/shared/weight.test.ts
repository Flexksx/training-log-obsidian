import assert from "node:assert/strict";
import { test } from "node:test";
import { Weight } from "../../../src/domains/shared/weight.ts";

test("weights read kilograms and reject zero, blanks and non-numbers", () => {
  assert.equal(Weight.parse(20, "kg")?.kilograms, 20);
  assert.equal(Weight.parse("2.5", "kg")?.kilograms, 2.5);
  assert.equal(Weight.parse(0, "kg"), undefined);
  assert.equal(Weight.parse(-20, "kg"), undefined);
  assert.equal(Weight.parse("", "kg"), undefined);
  assert.equal(Weight.parse(undefined, "kg"), undefined);
  assert.equal(Weight.parse("heavy", "kg"), undefined);
  assert.equal(Weight.parse(Number.POSITIVE_INFINITY, "kg"), undefined);
});

test("weight construction throws for a value outside the invariant", () => {
  assert.throws(() => Weight.of(0, "kg"), new RangeError("0 is not a positive weight"));
  assert.throws(
    () => Weight.of(Number.NaN, "kg"),
    new RangeError("NaN is not a positive weight"),
  );
  assert.equal(Weight.of(2.5, "kg").kilograms, 2.5);
});

test("a pound weight supplies its equivalent in kilograms", () => {
  assert.equal(Weight.of(1, "lbs").kilograms, 0.45359237);
});
