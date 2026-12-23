import type { KeyboardEvent } from "react";
import { CardBody } from "../../../design-system/CardBody.tsx";
import { SearchField } from "../../../design-system/SearchField.tsx";
import type { RankExerciseMatches } from "../../core/application/ports.ts";
import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
import type { ExerciseKey } from "../../core/domain/exercise-key.ts";
import { ExerciseSearchResults } from "./exercise-search-results.tsx";
import { exerciseToAdd, searchResultsOf } from "./search-results.ts";
import type { OpenExerciseSearchView } from "./search-state.ts";

type ExerciseSearchBodyProps = {
  readonly view: OpenExerciseSearchView;
  readonly catalog: readonly SearchEntry[];
  readonly takenKeys: readonly ExerciseKey[];
  readonly rankMatches: RankExerciseMatches;
};

export const ExerciseSearchBody = ({
  view,
  catalog,
  takenKeys,
  rankMatches,
}: ExerciseSearchBodyProps) => {
  const { results, typed, newKey } = searchResultsOf(
    catalog,
    takenKeys,
    view.query,
    rankMatches,
  );

  const addTopResult = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || typed === undefined) {
      return;
    }
    view.add(exerciseToAdd(results, catalog, typed));
  };

  return (
    <CardBody>
      <SearchField
        value={view.query}
        placeholder={'Search, for example "bp" or "inc db"'}
        focusOnMount={view.kind === "searching"}
        onChange={view.changeQuery}
        onKeyDown={addTopResult}
      />
      <ExerciseSearchResults results={results} newKey={newKey} onAdd={view.add} />
    </CardBody>
  );
};
