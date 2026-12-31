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

  type Props = {
    rows: readonly PlanRow[];
    onStatus: (row: PlanRow, status: SessionStatus) => void;
    onOpen: (notePath: string) => void;
  };

  const ACTION_VARIANTS = {
    done: { done: "primary", skipped: "default" },
    skipped: { done: "default", skipped: "primary" },
    due: { done: "default", skipped: "default" },
    upcoming: null,
  } satisfies Record<
    PlanRow["state"],
    Record<SessionStatus, "primary" | "default"> | null
  >;

  let { rows, onStatus, onOpen }: Props = $props();
  const done = $derived(rows.filter(row => row.state === "done").length);
</script>

<Section title="This week's plan" note={`${done} of ${rows.length} done`}>
  <div>
    {#each rows as row (`${row.date.value}:${row.activity.key}`)}
      {const actions = $derived(ACTION_VARIANTS[row.state])}
      <ListRow variant="compact">
        <div class="app-plan-week-row">
          <span class="app-plan-week-when">
            <Text variant="emphasis">{formatShortDate(row.date)}</Text>
          </span>
          <span class="app-plan-week-what">
            {#if row.state === "done" || row.state === "skipped"}
              {const notePath = $derived(row.notePath)}
              <Link
                href={notePath}
                onClick={event => interceptLink(event, () => onOpen(notePath))}
              >
                <Text variant="body">{row.activity.label}</Text>
              </Link>
            {:else}
              <Text variant="body">{row.activity.label}</Text>
            {/if}
            {#if row.state === "done" && row.recorded}
              <Text variant="caption">{row.recorded}</Text>
            {/if}
          </span>
          <span class="app-plan-week-actions">
            {#if actions}
              <Chip variant={actions.done} onClick={() => onStatus(row, "done")}>
                Done
              </Chip>
              <Chip variant={actions.skipped} onClick={() => onStatus(row, "skipped")}>
                Skip
              </Chip>
            {/if}
          </span>
        </div>
      </ListRow>
    {/each}
  </div>
</Section>
