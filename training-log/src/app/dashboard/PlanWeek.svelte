<script lang="ts">
  import Chip from "../../design-system/Chip.svelte";
  import Link from "../../design-system/Link.svelte";
  import ListRow from "../../design-system/ListRow.svelte";
  import Section from "../../design-system/Section.svelte";
  import Text from "../../design-system/Text.svelte";
  import {
    type Activity,
    activityKey,
    type AttendanceChoice,
  } from "../../scheduled-activity/core/index.ts";
  import { formatShortDate } from "../format.ts";
  import { interceptLink } from "./open-note.ts";
  import type { PlanRow } from "./plan-week.ts";

  type Props = {
    rows: readonly PlanRow[];
    onAttendance: (activity: Activity, choice: AttendanceChoice) => void;
    onReturnToPlanned: (activity: Activity) => void;
    onOpen: (notePath: string) => void;
  };

  const ATTENDANCE_LABELS = {
    attended: "Attended",
    skipped: "Skip",
  } satisfies Record<AttendanceChoice, string>;
  const ATTENDANCE_CHOICES = ["attended", "skipped"] as const;

  let { rows, onAttendance, onReturnToPlanned, onOpen }: Props = $props();
  const attended = $derived(rows.filter(row => row.state === "attended").length);
</script>

<Section title="This week's plan" note={`${attended} of ${rows.length} attended`}>
  <div>
    {#each rows as row (activityKey(row.activity))}
      <ListRow variant="compact">
        <div class="app-plan-week-row">
          <span class="app-plan-week-when">
            <Text variant="emphasis">{formatShortDate(row.activity.date)}</Text>
          </span>
          <span class="app-plan-week-what">
            {#if row.state === "attended" || row.state === "skipped"}
              {const notePath = $derived(row.notePath)}
              <Link
                href={notePath}
                onClick={event => interceptLink(event, () => onOpen(notePath))}
              >
                <Text variant="body">{row.activity.name}</Text>
              </Link>
            {:else}
              <Text variant="body">{row.activity.name}</Text>
            {/if}
          </span>
          <span class="app-plan-week-actions">
            {#if row.day !== "future"}
              {#each ATTENDANCE_CHOICES as choice (choice)}
                <Chip
                  variant={row.activity.status === choice ? "primary" : "default"}
                  onClick={() => onAttendance(row.activity, choice)}
                >
                  {ATTENDANCE_LABELS[choice]}
                </Chip>
              {/each}
            {/if}
            {#if row.day === "today" && row.activity.status !== "planned"}
              <Chip variant="default" onClick={() => onReturnToPlanned(row.activity)}>
                Return to planned
              </Chip>
            {/if}
          </span>
        </div>
      </ListRow>
    {/each}
  </div>
</Section>
