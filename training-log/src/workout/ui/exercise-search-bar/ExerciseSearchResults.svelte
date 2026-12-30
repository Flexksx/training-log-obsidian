<script lang="ts">
  import Text from "../../../design-system/Text.svelte";
  import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
  import type { ExerciseKey } from "../../core/domain/exercise-key.ts";

  type ExerciseSearchResultsProps = {
    readonly results: readonly SearchEntry[];
    readonly newKey: ExerciseKey | undefined;
    readonly onAdd: (key: ExerciseKey) => void;
  };

  let { results, newKey, onAdd }: ExerciseSearchResultsProps = $props();
</script>

{#snippet searchOption(key: ExerciseKey, label: string, note?: string)}
  <button
    type="button"
    class="add-exercise-option"
    role="option"
    aria-selected="false"
    onclick={() => onAdd(key)}
  >
    <span>{label}</span>
    {#if note}
      <span class="add-exercise-option-note">{note}</span>
    {/if}
  </button>
{/snippet}

<div class="add-exercise-options" role="listbox" aria-label="Exercises">
  {#each results as entry (entry.key.name)}
    {@render searchOption(
      entry.key,
      entry.key.name,
      entry.recentRank === undefined ? entry.category : "recent",
    )}
  {/each}
  {#if newKey}
    {@render searchOption(newKey, `+ New: “${newKey.name}”`)}
  {/if}
  {#if !results.length && !newKey}
    <Text variant="muted">Type a name to search or add an exercise.</Text>
  {/if}
</div>
