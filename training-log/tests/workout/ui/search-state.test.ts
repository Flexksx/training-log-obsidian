import assert from "node:assert/strict";
import { test } from "node:test";
import { ExerciseKey } from "../../../src/workout/core/domain/exercise-key.ts";
import {
  closedSearch,
  type SearchViewActions,
  searchFor,
  searchViewOf,
} from "../../../src/workout/ui/exercise-search-bar/search-state.ts";

const actions = (calls: string[]): SearchViewActions => ({
  changeQuery: query => {
    calls.push(`change:${query}`);
    return searchFor(query);
  },
  add: () => {
    calls.push("add");
  },
  close: () => {
    calls.push("close");
    return closedSearch();
  },
});

test("a session without exercises opens the first exercise search", () => {
  const view = searchViewOf({ kind: "closed" }, [], actions([]));

  assert.ok(view.kind === "first-exercise");
  assert.equal(view.query, "");
});

test("the first exercise search keeps the query typed while searching", () => {
  const view = searchViewOf({ kind: "searching", query: "bp" }, [], actions([]));

  assert.ok(view.kind === "first-exercise");
  assert.equal(view.query, "bp");
});

test("a closed search with exercises opens an empty search", () => {
  const calls: string[] = [];
  const view = searchViewOf(
    { kind: "closed" },
    [ExerciseKey.of("Squat")],
    actions(calls),
  );

  assert.ok(view.kind === "closed");
  assert.deepEqual(view.open(), { kind: "searching", query: "" });
  assert.deepEqual(calls, ["change:"]);
});

test("a searching view with exercises keeps the query and can close", () => {
  const calls: string[] = [];
  const view = searchViewOf(
    { kind: "searching", query: "bp" },
    [ExerciseKey.of("Squat")],
    actions(calls),
  );

  assert.ok(view.kind === "searching");
  assert.equal(view.query, "bp");
  assert.deepEqual(view.close(), { kind: "closed" });
  assert.deepEqual(calls, ["close"]);
});
