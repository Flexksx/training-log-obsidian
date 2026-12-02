<script lang="ts">
  import Chip from "design-system/Chip";
  import ListRow from "design-system/ListRow";
  import Section from "design-system/Section";
  import Text from "design-system/Text";
  import { formatShortDate } from "../format.ts";
  import type { PlanRow } from "./plan-week.ts";

  let {
    rows,
    onAttend,
    onSkip,
    onOpen,
  }: {
    rows: readonly PlanRow[];
    onAttend: (row: PlanRow) => void;
    onSkip: (row: PlanRow) => void;
    onOpen: (notePath: string) => void;
  } = $props();

  const done = $derived(rows.filter(row => row.state === "attended").length);
</script>


<Section title="This week's plan" note="{done} of {rows.length} done">
  <div>
    {#each rows as row (row.date + row.activity.key)}
      <ListRow variant="compact">
        <div class="row">
          <span class="when"><Text variant="emphasis">{formatShortDate(row.date)}</Text></span>
          <span class="what">
            <Text variant="body">{row.activity.label}</Text>
            {#if row.recorded}<Text variant="caption">{row.recorded}</Text>{/if}
          </span>
          <span class="actions">
            {#if row.state === "due"}
              <Chip variant="default" onclick={() => onAttend(row)}>Did it</Chip>
              <Chip variant="default" onclick={() => onSkip(row)}>Skipped</Chip>
            {:else if row.state === "attended"}
              <Chip variant="default" onclick={() => onOpen(row.notePath)}>Done</Chip>
            {:else if row.state === "skipped"}
              <Chip variant="default" onclick={() => onOpen(row.notePath)}>Skipped</Chip>
            {/if}
          </span>
        </div>
      </ListRow>
    {/each}
  </div>
</Section>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ds-space-2xs) var(--ds-space-m);
  }
  .when {
    flex: 0 0 8.5em;
    white-space: nowrap;
  }
  .what {
    display: flex;
    flex: 1 1 8em;
    flex-direction: column;
    gap: var(--ds-space-2xs);
    min-width: 0;
  }
  .actions {
    display: flex;
    gap: var(--ds-space-xs);
    margin-left: auto;
  }
</style>
