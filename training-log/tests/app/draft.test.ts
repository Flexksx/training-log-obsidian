import assert from "node:assert/strict";
import { test } from "node:test";
import {
  missingInputMessage,
  seedDraft,
  setFromDraft,
  withField,
} from "../../src/app/exercise-logger/draft.ts";

test("a draft becomes a set only when the fields its kind needs are filled", () => {
  assert.deepEqual(
    setFromDraft({
      kind: "weight",
      reps: 8,
      kilograms: 40,
      minutes: null,
      seconds: null,
    }),
    {
      kind: "weight",
      reps: 8,
      kilograms: 40,
    },
  );
  assert.equal(
    setFromDraft({
      kind: "weight",
      reps: 8,
      kilograms: 0,
      minutes: null,
      seconds: null,
    }),
    undefined,
  );
  assert.equal(
    setFromDraft({
      kind: "weight",
      reps: 8,
      kilograms: null,
      minutes: null,
      seconds: null,
    }),
    undefined,
  );
  assert.equal(
    setFromDraft({
      kind: "body",
      reps: 0,
      kilograms: null,
      minutes: null,
      seconds: null,
    }),
    undefined,
  );
  assert.deepEqual(
    setFromDraft({
      kind: "time",
      reps: null,
      kilograms: null,
      minutes: 1,
      seconds: 30,
    }),
    {
      kind: "time",
      seconds: 90,
    },
  );
  assert.equal(
    setFromDraft({ kind: "time", reps: null, kilograms: null, minutes: 0, seconds: 0 }),
    undefined,
  );
});

test("a seeded draft keeps the last set and its kind", () => {
  const seeded = seedDraft("Plank", { kind: "time", seconds: 125 });
  assert.equal(seeded.kind, "time");
  assert.equal(setFromDraft(seeded)?.kind, "time");
});

test("editing one field keeps the rest and asks for the right input", () => {
  const draft = withField(
    { kind: "body", reps: 8, kilograms: null, minutes: null, seconds: null },
    "reps",
    12,
  );
  assert.deepEqual(draft, {
    kind: "body",
    reps: 12,
    kilograms: null,
    minutes: null,
    seconds: null,
  });
  assert.equal(missingInputMessage("weight"), "Enter reps and weight");
  assert.equal(missingInputMessage("time"), "Enter a time");
});
