import assert from "node:assert/strict";
import { test } from "node:test";
import { TrainingLogSettings } from "../../src/app/settings.ts";

test("settings read a saved activity folder and expose it for saving", () => {
  const settings = new TrainingLogSettings({ activityFolder: "Activities" });

  assert.equal(settings.activityFolder, "Activities");
  assert.deepEqual(settings.toData(), { activityFolder: "Activities" });
});

test("settings ignore saved data without an activity folder", () => {
  assert.equal(new TrainingLogSettings(null).activityFolder, "");
  assert.equal(new TrainingLogSettings({}).activityFolder, "");
  assert.equal(new TrainingLogSettings({ activityFolder: 3 }).activityFolder, "");
});

test("changing the activity folder updates the snapshot and notifies subscribers", () => {
  const settings = new TrainingLogSettings(undefined);
  let notifications = 0;
  settings.subscribe(() => {
    notifications += 1;
  });

  settings.activityFolder = "Activities";

  assert.equal(settings.getSnapshot(), "Activities");
  assert.equal(notifications, 1);
});

test("setting the same activity folder does not notify subscribers", () => {
  const settings = new TrainingLogSettings({ activityFolder: "Activities" });
  let notifications = 0;
  settings.subscribe(() => {
    notifications += 1;
  });

  settings.activityFolder = "Activities";

  assert.equal(notifications, 0);
});

test("unsubscribing stops settings notifications", () => {
  const settings = new TrainingLogSettings(undefined);
  let notifications = 0;
  const unsubscribe = settings.subscribe(() => {
    notifications += 1;
  });

  unsubscribe();
  settings.activityFolder = "Activities";

  assert.equal(notifications, 0);
});
