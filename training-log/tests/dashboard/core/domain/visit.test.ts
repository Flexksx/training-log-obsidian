import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  AttendanceRecord,
  WorkoutRecord,
} from "../../../../src/dashboard/core/domain/records.ts";
import { todayWorkoutOf } from "../../../../src/dashboard/core/domain/today-workout.ts";
import { GYM, visitsOf } from "../../../../src/dashboard/core/domain/visit.ts";
import { Duration } from "../../../../src/domains/shared/duration.ts";
import { IsoDate } from "../../../../src/domains/shared/iso-date.ts";
import {
  type ActivityName,
  parseActivityName,
} from "../../../../src/scheduled-activity/core/domain/activity.ts";

const nameOrThrow = (value: string): ActivityName => {
  const name = parseActivityName(value);
  assert.ok(name);
  return name;
};

const CAPOEIRA = nameOrThrow("Capoeira");

const workoutOn = (date: IsoDate): WorkoutRecord => ({
  date,
  notePath: `${date.value} Workout.md`,
  session: { kind: "workout", date, exercises: [] },
  duration: Duration.parse("1h"),
});

const attendedOn = (date: IsoDate, name: ActivityName): AttendanceRecord => ({
  notePath: `${date.value} ${name}.md`,
  attendance: { status: "attended", date, name },
});

const skippedCapoeiraOn = (date: IsoDate): AttendanceRecord => ({
  notePath: `${date.value} Capoeira.md`,
  attendance: { status: "skipped", date, name: CAPOEIRA },
});

test("workouts and attended notes become visits, skipped notes do not", () => {
  const day = IsoDate.of("2026-10-20");
  const visits = visitsOf(
    [attendedOn(day, CAPOEIRA), skippedCapoeiraOn(IsoDate.of("2026-10-21"))],
    [workoutOn(day)],
  );

  assert.deepEqual(
    visits.map(visit => [visit.date.value, visit.activity.key, visit.notePath]),
    [
      ["2026-10-20", GYM.key, "2026-10-20 Workout.md"],
      ["2026-10-20", "capoeira", "2026-10-20 Capoeira.md"],
    ],
  );
});

test("an attended gym note yields to the workout note on the same day", () => {
  const day = IsoDate.of("2026-10-20");
  const gymNote = attendedOn(day, nameOrThrow("Gym"));
  const visits = visitsOf([gymNote], [workoutOn(day)]);

  assert.equal(visits.length, 1);
  assert.equal(visits[0]?.notePath, "2026-10-20 Workout.md");
});

test("the workout visit keeps the duration from its note", () => {
  const [visit] = visitsOf([], [workoutOn(IsoDate.of("2026-10-20"))]);

  assert.equal(visit?.duration?.seconds, 3600);
});

test("today's workout is existing when a workout note sits on today", () => {
  const today = IsoDate.of("2026-10-22");
  const workout = workoutOn(today);

  assert.deepEqual(todayWorkoutOf([workout], today), {
    kind: "existing",
    notePath: workout.notePath,
  });
});

test("today's workout is missing when no workout note sits on today", () => {
  const today = IsoDate.of("2026-10-22");

  assert.deepEqual(todayWorkoutOf([workoutOn(IsoDate.of("2026-10-21"))], today), {
    kind: "missing",
  });
});
