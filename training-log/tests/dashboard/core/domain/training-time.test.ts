import assert from "node:assert/strict";
import { test } from "node:test";
import { weeklyTrainingTime } from "../../../../src/dashboard/core/domain/training-time.ts";
import { Duration } from "../../../../src/domains/shared/duration.ts";
import { IsoDate } from "../../../../src/domains/shared/iso-date.ts";

const TODAY = IsoDate.of("2026-10-22");
const SWIMMING = { key: "swimming", label: "Swimming" };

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
