<script lang="ts">
  import CardBody from "../../../design-system/CardBody.svelte";
  import SearchField from "../../../design-system/SearchField.svelte";
  import type { RankExerciseMatches } from "../../core/application/ports.ts";
  import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
  import type { ExerciseKey } from "../../core/domain/exercise-key.ts";
  import ExerciseSearchResults from "./ExerciseSearchResults.svelte";
  import { exerciseToAdd, searchResultsOf } from "./search-results.ts";
  import type { OpenExerciseSearchView } from "./search-state.ts";

  type ExerciseSearchBodyProps = {
    readonly view: OpenExerciseSearchView;
    readonly catalog: readonly SearchEntry[];
    readonly takenKeys: readonly ExerciseKey[];
    readonly rankMatches: RankExerciseMatches;
  };

  let { view, catalog, takenKeys, rankMatches }: ExerciseSearchBodyProps = $props();
  const { results, typed, newKey } = $derived(
    searchResultsOf(catalog, takenKeys, view.query, rankMatches),
  );

  const addTopResult = (event: KeyboardEvent) => {
    if (event.key !== "Enter" || typed === undefined) {
      return;
    }
    view.add(exerciseToAdd(results, catalog, typed));
  };
</script>

<CardBody>
  <SearchField
    value={view.query}
    placeholder={'Search, for example "bp" or "inc db"'}
    focusOnMount={view.kind === "searching"}
    onChange={view.changeQuery}
    onKeyDown={addTopResult}
  />
  <ExerciseSearchResults {results} {newKey} onAdd={view.add} />
</CardBody>
