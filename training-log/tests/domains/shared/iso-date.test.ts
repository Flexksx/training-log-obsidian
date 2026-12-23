import assert from "node:assert/strict";
import { test } from "node:test";
import { IsoDate } from "../../../src/domains/shared/iso-date.ts";

test("only real calendar days count as dates", () => {
  assert.equal(IsoDate.parse("2026-10-21")?.value, "2026-10-21");
  assert.equal(IsoDate.parse(" 2026-10-21 ")?.value, "2026-10-21");
  assert.equal(IsoDate.parse("2026-02-31"), undefined);
  assert.equal(IsoDate.parse("2026-13-01"), undefined);
  assert.equal(IsoDate.parse("2026-1-1"), undefined);
  assert.equal(IsoDate.parse("Workout"), undefined);
});

test("date construction throws for a value outside the invariant", () => {
  assert.throws(
    () => IsoDate.of("2026-02-31"),
    new RangeError("2026-02-31 is not an ISO date"),
  );
  assert.equal(IsoDate.of("2026-10-21").value, "2026-10-21");
});

test("a date comes from the first value that holds one", () => {
  assert.equal(IsoDate.firstOf("2026-10-21T18:30", "whatever")?.value, "2026-10-21");
  assert.equal(IsoDate.firstOf(undefined, "2026-10-21 Capoeira")?.value, "2026-10-21");
  assert.equal(IsoDate.firstOf("2026-02-31", "no date"), undefined);
});

test("weeks still start on Monday", () => {
  const date = IsoDate.of("2026-10-22");
  assert.equal(date.weekStart().value, "2026-10-19");
  assert.equal(date.weekEnd().value, "2026-10-25");
  assert.equal(IsoDate.of("2026-10-19").addDays(7).value, "2026-10-26");
  assert.equal(IsoDate.of("2026-10-19").addWeeks(1).value, "2026-10-26");
});

test("dates convert to and from Date objects and measure whole days", () => {
  const earlier = IsoDate.of("2026-10-19");
  const later = IsoDate.of("2026-10-22");

  assert.equal(IsoDate.fromDate(new Date(2026, 9, 22)).value, "2026-10-22");
  assert.equal(earlier.toDate().getDate(), 19);
  assert.equal(later.daysSince(earlier), 3);
});

test("dates compare and test equality by calendar day", () => {
  const earlier = IsoDate.of("2026-10-19");
  const later = IsoDate.of("2026-10-22");

  assert.equal(earlier.equals(IsoDate.of("2026-10-19")), true);
  assert.equal(earlier.equals(later), false);
  assert.equal(earlier.compare(later), -1);
  assert.equal(later.compare(earlier), 1);
  assert.equal(earlier.compare(IsoDate.of("2026-10-19")), 0);
  assert.equal(earlier.isBefore(later), true);
  assert.equal(earlier.isAfter(later), false);
});
