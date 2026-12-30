<script lang="ts">
  import Dot from "../../design-system/Dot.svelte";
  import ListRow from "../../design-system/ListRow.svelte";
  import Section from "../../design-system/Section.svelte";
  import Text from "../../design-system/Text.svelte";
  import type { Visit } from "../../domains/activity/visit.ts";
  import type { WorkoutNote } from "../../workout/obsidian/index.ts";
  import { formatShortDate } from "../format.ts";
  import { SERIES_OF_ACTIVITY } from "../series.ts";
  import { interceptLink } from "./open-note.ts";
  import { recentSessionRows } from "./recent-sessions.ts";

  type Props = {
    visits: readonly Visit[];
    workouts: readonly WorkoutNote[];
    onOpen: (notePath: string) => void;
  };

  let { visits, workouts, onOpen }: Props = $props();
  const rows = $derived(recentSessionRows(visits, workouts));
</script>

<Section title="Recent sessions" note={`${visits.length} logged`}>
  <div>
    {#each rows as { visit, title, numbers } (visit.notePath)}
      <ListRow
        variant="roomy"
        href={visit.notePath}
        onClick={event => interceptLink(event, () => onOpen(visit.notePath))}
      >
        <div class="app-recent-sessions-session">
          <span class="app-recent-sessions-date">
            <Text variant="emphasis">
              <Dot series={SERIES_OF_ACTIVITY[visit.activity.key]} />
              {formatShortDate(visit.date)}
            </Text>
          </span>
          <Text variant="truncate">{title}</Text>
          <Text variant="caption">{numbers.join(" · ") || "No details"}</Text>
        </div>
      </ListRow>
    {/each}
  </div>
</Section>
