import { prepareFuzzySearch, sortSearchResults } from "obsidian";
import type { RankExerciseMatches } from "../core/application/ports.ts";

export const rankExerciseMatches: RankExerciseMatches = (query, candidates) => {
  const matchName = prepareFuzzySearch(query);
  const results = candidates.flatMap(entry => {
    const match = matchName(entry.key.name);
    return match === null ? [] : [{ entry, match }];
  });
  sortSearchResults(results);
  return results.map(({ entry }) => entry);
};
