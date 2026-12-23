import assert from "node:assert/strict";
import { test } from "node:test";
import { CAPOEIRA, GYM } from "../../../src/domains/activity/activities.ts";
import {
  buildActivityDays,
  countActivities,
  weekStreaks,
} from "../../../src/domains/activity/consistency.ts";
import { weeklyEnergy } from "../../../src/domains/activity/energy.ts";
import { Kilocalories } from "../../../src/domains/activity/kilocalories.ts";
import { Visit } from "../../../src/domains/activity/visit.ts";
import { Duration } from "../../../src/domains/shared/duration.ts";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";

const TODAY = IsoDate.of("2026-10-22");

test("visits up to today group by day, and later visits are left out", () => {
  const days = buildActivityDays(
    [
      Visit.of({ date: IsoDate.of("2026-10-21"), activity: GYM, notePath: "a.md" }),
      Visit.of({
        date: IsoDate.of("2026-10-21"),
        activity: CAPOEIRA,
        notePath: "b.md",
      }),
      Visit.of({ date: IsoDate.of("2026-10-22"), activity: GYM, notePath: "c.md" }),
      Visit.of({ date: IsoDate.of("2026-10-23"), activity: GYM, notePath: "d.md" }),
    ],
    TODAY,
  );
  assert.deepEqual(
    days,
    new Map([
      ["2026-10-21", new Set(["gym", "capoeira"])],
      ["2026-10-22", new Set(["gym"])],
    ]),
  );
});

test("week streak counts full weeks at target and the current week once it hits", () => {
  const visit = (date: IsoDate) =>
    Visit.of({ date, activity: GYM, notePath: `${date.value}.md` });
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

test("a week sums durations and calories per activity", () => {
  const visits = [
    Visit.of({
      date: IsoDate.of("2026-10-20"),
      activity: GYM,
      notePath: "w.md",
      duration: Duration.parse("1h"),
      kilocalories: Kilocalories.parse(500),
    }),
  ];
  const [week] = weeklyEnergy(visits, TODAY, 8);

  assert.equal(week?.weekStart.value, "2026-10-19");
  assert.equal(week?.durations.gym.seconds, 3600);
  assert.equal(week?.durations.capoeira.seconds, 0);
  assert.equal(week?.kilocalories.amount, 500);
  assert.equal(week?.untimedVisits, 0);
});
