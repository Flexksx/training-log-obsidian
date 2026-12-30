<script lang="ts">
  import Button from "../../../design-system/Button.svelte";
  import Card from "../../../design-system/Card.svelte";
  import CardHeader from "../../../design-system/CardHeader.svelte";
  import Text from "../../../design-system/Text.svelte";
  import type { RankExerciseMatches } from "../../core/application/ports.ts";
  import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
  import type { ExerciseKey } from "../../core/domain/exercise-key.ts";
  import { assertNever } from "../assert-never.ts";
  import ExerciseSearchBody from "./ExerciseSearchBody.svelte";
  import type { ExerciseSearchView } from "./search-state.ts";

  type AddExerciseProps = {
    readonly view: ExerciseSearchView;
    readonly catalog: readonly SearchEntry[];
    readonly takenKeys: readonly ExerciseKey[];
    readonly rankMatches: RankExerciseMatches;
  };

  let { view, catalog, takenKeys, rankMatches }: AddExerciseProps = $props();
</script>

{#if view.kind === "closed"}
  <div class="add-exercise">
    <Button variant="dashed" onClick={view.open}>+ Add exercise</Button>
  </div>
{:else if view.kind === "first-exercise" || view.kind === "searching"}
  <Card variant="panel">
    <CardHeader>
      {#if view.kind === "first-exercise"}
        <Text variant="title">Start with your first exercise</Text>
      {:else}
        <Text variant="title">Add exercise</Text>
        <Button variant="link" onClick={view.close}>Cancel</Button>
      {/if}
    </CardHeader>
    <ExerciseSearchBody {view} {catalog} {takenKeys} {rankMatches} />
  </Card>
{:else}
  {assertNever(view)}
{/if}
