import assert from "node:assert/strict";
import { test } from "node:test";
import {
  activityOfName,
  activityOfNoteType,
  GYM,
} from "../../../src/domains/activity/activities.ts";

test("new gym notes use the training-log-workout type", () => {
  assert.equal(GYM.noteType, "training-log-workout");
  assert.equal(activityOfNoteType("training-log-workout"), GYM);
});

test("legacy workout notes still count as gym activity", () => {
  assert.equal(activityOfNoteType("workout"), GYM);
});

test("an activity is found by key or label, in any case", () => {
  assert.equal(activityOfName("capoeira")?.key, "capoeira");
  assert.equal(activityOfName(" Gym ")?.key, "gym");
  assert.equal(activityOfName("CAPOEIRA")?.key, "capoeira");
  assert.equal(activityOfName("swimming"), undefined);
  assert.equal(activityOfName(undefined), undefined);
});
