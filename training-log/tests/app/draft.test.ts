import assert from "node:assert/strict";
import { test } from "node:test";
import { Duration } from "../../src/domains/shared/duration.ts";
import { RepsCount } from "../../src/domains/shared/reps-count.ts";
import { Weight } from "../../src/domains/shared/weight.ts";
import {
  missingInputMessage,
  seedDraft,
  setFromDraft,
  withField,
} from "../../src/workout/ui/exercise-logger/draft.ts";

const duration = (text: string): Duration => {
  const parsed = Duration.parse(text);
  assert.ok(parsed);
  return parsed;
};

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
      repCount: RepsCount.of(8),
      weight: Weight.of(40, "kg"),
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
      kind: "bodyweight",
      reps: 0,
      kilograms: null,
      minutes: null,
      seconds: null,
    }),
    undefined,
  );
  assert.deepEqual(
    setFromDraft({
      kind: "timed",
      reps: null,
      kilograms: null,
      minutes: 1,
      seconds: 30,
    }),
    {
      kind: "timed",
      duration: duration("90 s"),
    },
  );
  assert.equal(
    setFromDraft({
      kind: "timed",
      reps: null,
      kilograms: null,
      minutes: 0,
      seconds: 0,
    }),
    undefined,
  );
});

test("a seeded draft keeps the last set and its kind", () => {
  const seeded = seedDraft({ kind: "timed", duration: duration("125 s") });
  assert.equal(seeded.kind, "timed");
  assert.equal(setFromDraft(seeded)?.kind, "timed");
});

test("a draft without logged sets uses the default set kind", () => {
  assert.equal(seedDraft().kind, "weight");
});

test("editing one field keeps the rest and asks for the right input", () => {
  const draft = withField(
    { kind: "bodyweight", reps: 8, kilograms: null, minutes: null, seconds: null },
    "reps",
    12,
  );
  assert.deepEqual(draft, {
    kind: "bodyweight",
    reps: 12,
    kilograms: null,
    minutes: null,
    seconds: null,
  });
  assert.equal(missingInputMessage("weight"), "Enter reps and weight");
  assert.equal(missingInputMessage("timed"), "Enter a time");
});
