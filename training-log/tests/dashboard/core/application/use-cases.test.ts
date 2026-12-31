import assert from "node:assert/strict";
import { test } from "node:test";
import type { DashboardSource } from "../../../../src/dashboard/core/application/ports.ts";
import { loadDashboard } from "../../../../src/dashboard/core/application/use-cases.ts";
import type {
  AttendanceRecord,
  WorkoutRecord,
} from "../../../../src/dashboard/core/domain/records.ts";
import { IsoDate } from "../../../../src/domains/shared/iso-date.ts";
import {
  type ActivityName,
  parseActivityName,
} from "../../../../src/scheduled-activity/core/domain/activity.ts";
import { Weekday } from "../../../../src/scheduled-activity/core/domain/weekday.ts";

const TODAY = IsoDate.of("2026-10-22");

const nameOrThrow = (value: string): ActivityName => {
  const name = parseActivityName(value);
  assert.ok(name);
  return name;
};

const sourceOf = (
  attendanceNotes: readonly AttendanceRecord[],
  workouts: readonly WorkoutRecord[],
): DashboardSource => ({
  readActivity: () => ({
    schedules: [
      {
        activityName: nameOrThrow("Capoeira"),
        weekdays: [Weekday.ofDate(TODAY)],
      },
    ],
    attendanceNotes,
  }),
  readWorkouts: () => Promise.resolve(workouts),
});

test("the dashboard carries today, visits, workouts, days, today's workout and plan", async () => {
  const workout: WorkoutRecord = {
    date: TODAY,
    notePath: "2026-10-22 Workout.md",
    session: { kind: "workout", date: TODAY, exercises: [] },
  };

  const dashboard = await loadDashboard(sourceOf([], [workout]), TODAY);

  assert.equal(dashboard.today.value, "2026-10-22");
  assert.deepEqual(dashboard.visits, [
    {
      date: TODAY,
      activity: { key: "gym", label: "Gym" },
      notePath: workout.notePath,
      duration: undefined,
    },
  ]);
  assert.equal(dashboard.workouts.length, 1);
  assert.equal(dashboard.todayWorkout.kind, "existing");
  assert.deepEqual(
    dashboard.plan.map(row => row.state),
    ["due"],
  );
});

test("the dashboard plan includes each scheduled day of the current week", async () => {
  const dashboard = await loadDashboard(sourceOf([], []), TODAY);

  assert.deepEqual(
    dashboard.plan.map(row => row.activity.date.value),
    ["2026-10-22"],
  );
});
