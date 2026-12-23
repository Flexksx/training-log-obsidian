<script lang="ts">
  import Chip from "../../design-system/Chip.svelte";
  import Link from "../../design-system/Link.svelte";
  import ListRow from "../../design-system/ListRow.svelte";
  import Section from "../../design-system/Section.svelte";
  import Text from "../../design-system/Text.svelte";
  import type { SessionStatus } from "../../domains/activity/visit.ts";
  import { formatShortDate } from "../format.ts";
  import { interceptLink } from "./open-note.ts";
  import type { PlanRow } from "./plan-week.ts";

  let {
    rows,
    onStatus,
    onOpen,
  }: {
    rows: readonly PlanRow[];
    onStatus: (row: PlanRow, status: SessionStatus) => void;
    onOpen: (notePath: string) => void;
  } = $props();

  const done = $derived(rows.filter(row => row.state === "done").length);
</script>


<Section title="This week's plan" note="{done} of {rows.length} done">
  <div>
    {#each rows as row (`${row.date.value}:${row.activity.key}`)}
      <ListRow variant="compact">
        <div class="row">
          <span class="when"><Text variant="emphasis">{formatShortDate(row.date)}</Text></span>
          <span class="what">
            {#if row.notePath}
              <Link href={row.notePath} onclick={event => interceptLink(event, () => onOpen(row.notePath))}>
                <Text variant="body">{row.activity.label}</Text>
              </Link>
            {:else}
              <Text variant="body">{row.activity.label}</Text>
            {/if}
            {#if row.recorded}<Text variant="caption">{row.recorded}</Text>{/if}
          </span>
          <span class="actions">
            {#if row.state !== "upcoming"}
              <Chip variant={row.state === "done" ? "primary" : "default"} onclick={() => onStatus(row, "done")}>
                Done
              </Chip>
              <Chip variant={row.state === "skipped" ? "primary" : "default"} onclick={() => onStatus(row, "skipped")}>
                Skip
              </Chip>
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
