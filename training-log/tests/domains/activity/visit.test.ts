import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSessionStatus } from "../../../src/domains/activity/visit.ts";

test("a status reads done and skipped in any case and rejects the rest", () => {
  assert.equal(parseSessionStatus("done"), "done");
  assert.equal(parseSessionStatus(" SKIPPED "), "skipped");
  assert.equal(parseSessionStatus("skippd"), undefined);
  assert.equal(parseSessionStatus(undefined), undefined);
});
