import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildActivityDays,
  countActivities,
  weekStreaks,
} from "../../src/dashboard/core/domain/consistency.ts";
import { weeklyTrainingTime } from "../../src/dashboard/core/domain/training-time.ts";
import { GYM } from "../../src/dashboard/core/domain/visit.ts";
import { Duration } from "../../src/domains/shared/duration.ts";
import { IsoDate } from "../../src/domains/shared/iso-date.ts";

const TODAY = IsoDate.of("2026-10-22");
const SWIMMING = { key: "swimming", label: "Swimming" };

test("visits up to today group by day, and later visits are left out", () => {
  const days = buildActivityDays(
    [
      { date: IsoDate.of("2026-10-21"), activity: GYM, notePath: "a.md" },
      {
        date: IsoDate.of("2026-10-21"),
        activity: SWIMMING,
        notePath: "b.md",
      },
      { date: IsoDate.of("2026-10-22"), activity: GYM, notePath: "c.md" },
      { date: IsoDate.of("2026-10-23"), activity: GYM, notePath: "d.md" },
    ],
    TODAY,
  );
  assert.deepEqual(
    days,
    new Map([
      [
        "2026-10-21",
        new Map([
          ["gym", "Gym"],
          ["swimming", "Swimming"],
        ]),
      ],
      ["2026-10-22", new Map([["gym", "Gym"]])],
    ]),
  );
});

test("week streak counts full weeks at target and the current week once it hits", () => {
  const visit = (date: IsoDate) => ({
    date,
    activity: GYM,
    notePath: `${date.value}.md`,
  });
  const dates = [
    "2026-10-05",
    "2026-10-07",
    "2026-10-09",
    "2026-10-12",
    "2026-10-14",
    "2026-10-16",
    "2026-10-19",
  ].map(IsoDate.of);
  const days = buildActivityDays(dates.map(visit), TODAY);
  assert.equal(TODAY.weekStart().value, "2026-10-19");
  assert.equal(countActivities(days, IsoDate.of("2026-10-19"), TODAY), 1);
  assert.deepEqual(weekStreaks(days, TODAY), { current: 2, best: 2 });
});

test("a week sums durations per activity", () => {
  const visits = [
    {
      date: IsoDate.of("2026-10-20"),
      activity: SWIMMING,
      notePath: "w.md",
      duration: Duration.parse("1h"),
    },
    {
      date: IsoDate.of("2026-10-22"),
      activity: SWIMMING,
      notePath: "w2.md",
      duration: Duration.parse("30m"),
    },
  ];
  const [week] = weeklyTrainingTime(visits, TODAY, 8);

  assert.equal(week?.weekStart.value, "2026-10-19");
  assert.equal(week?.durations.get("swimming")?.duration.seconds, 5400);
  assert.equal(week?.untimedVisits, 0);
});
