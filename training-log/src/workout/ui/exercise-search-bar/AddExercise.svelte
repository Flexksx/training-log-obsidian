<script lang="ts">
  import Button from "../../../design-system/Button.svelte";
  import Card from "../../../design-system/Card.svelte";
  import CardBody from "../../../design-system/CardBody.svelte";
  import CardHeader from "../../../design-system/CardHeader.svelte";
  import Chip from "../../../design-system/Chip.svelte";
  import SearchField from "../../../design-system/SearchField.svelte";
  import Text from "../../../design-system/Text.svelte";
  import type { RankExerciseMatches } from "../../core/application/ports.ts";
  import { searchExercises } from "../../core/application/use-cases.ts";
  import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
  import { ExerciseKey } from "../../core/domain/exercise-key.ts";
  import { canCreateExercise, exerciseToAdd } from "./add-exercise.ts";
  import type { ExerciseSearchView } from "./search-state.ts";

  let {
    view,
    catalog,
    takenKeys,
    rankMatches,
  }: {
    view: ExerciseSearchView;
    catalog: readonly SearchEntry[];
    takenKeys: readonly ExerciseKey[];
    rankMatches: RankExerciseMatches;
  } = $props();

  const addTopResult = (
    event: KeyboardEvent,
    query: string,
    results: readonly SearchEntry[],
    add: (key: ExerciseKey) => void,
  ) => {
    const typed = ExerciseKey.parse(query);
    if (event.key !== "Enter" || typed === undefined) {
      return;
    }
    add(exerciseToAdd(results, catalog, typed));
  };
</script>

{#if view.kind === "closed"}
  <div class="add">
    <Button variant="dashed" onclick={view.open}>+ Add exercise</Button>
  </div>
{:else}
  {@const search = view}
  {@const results = searchExercises(catalog, search.query, takenKeys, rankMatches)}
  {@const typed = ExerciseKey.parse(search.query)}
  {@const newKey = typed && canCreateExercise(catalog, takenKeys, typed) ? typed : undefined}
  <Card variant="selected">
    <CardHeader>
      <Text variant="title">{search.kind === "searching" ? "Add exercise" : "Start with your first exercise"}</Text>
      {#if search.kind === "searching"}
        <Button variant="link" onclick={search.close}>Cancel</Button>
      {/if}
    </CardHeader>
    <CardBody>
      <SearchField
        bind:value={() => search.query, search.changeQuery}
        placeholder="Search, for example &quot;bp&quot; or &quot;inc db&quot;"
        focusOnMount={search.kind === "searching"}
        onkeydown={event => addTopResult(event, search.query, results, search.add)}
      />
      <div class="chips">
        {#each results as entry (entry.key.name)}
          <Chip variant="default" onclick={() => search.add(entry.key)}>
            <span>{entry.key.name}</span>
            <Text variant="note">{entry.recentRank === undefined ? entry.category : "recent"}</Text>
          </Chip>
        {/each}
        {#if newKey}
          <Chip variant="primary" onclick={() => search.add(newKey)}>+ New: “{newKey.name}”</Chip>
        {/if}
        {#if !results.length && !newKey}
          <Text variant="muted">Type a name to search or add an exercise.</Text>
        {/if}
      </div>
    </CardBody>
  </Card>
{/if}

<style>
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ds-space-xs);
  }
  @container (min-width: 520px) {
    .add {
      align-self: flex-start;
    }
  }
</style>
