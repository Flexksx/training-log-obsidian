import assert from "node:assert/strict";
import { test } from "node:test";
import { Kilocalories } from "../../../src/domains/activity/kilocalories.ts";

test("kilocalories read numbers and strings and reject the rest", () => {
  assert.equal(Kilocalories.parse(400)?.amount, 400);
  assert.equal(Kilocalories.parse("512")?.amount, 512);
  assert.equal(Kilocalories.parse("400 kcal"), undefined);
  assert.equal(Kilocalories.parse(0), undefined);
  assert.equal(Kilocalories.parse(""), undefined);
});

test("kilocalories format with thousands and total without gaps", () => {
  assert.equal(Kilocalories.parse(1200)?.format(), "1,200 kcal");
  assert.equal(
    Kilocalories.total([
      Kilocalories.parse(200),
      undefined,
      Kilocalories.parse(350),
    ]).format(),
    "550 kcal",
  );
});
