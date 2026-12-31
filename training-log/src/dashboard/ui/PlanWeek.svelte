<script lang="ts">
  import Link from "../../design-system/Link.svelte";
  import ListRow from "../../design-system/ListRow.svelte";
  import Section from "../../design-system/Section.svelte";
  import Text from "../../design-system/Text.svelte";
  import {
    type Activity,
    activityKey,
    type ActivityAttendanceStatus,
  } from "../../scheduled-activity/core/index.ts";
  import {
    ATTENDANCE_STATUS_LABELS,
    AttendanceActions,
    attendanceViewOf,
  } from "../../scheduled-activity/ui/index.ts";
  import type { PlanRow } from "../core/index.ts";
  import { formatShortDate } from "./format.ts";
  import { interceptLink } from "./open-note.ts";

  type Props = {
    rows: readonly PlanRow[];
    onChangeAttendance: (activity: Activity, status: ActivityAttendanceStatus) => void;
    onOpen: (notePath: string) => void;
  };

  let { rows, onChangeAttendance, onOpen }: Props = $props();
  const attended = $derived(rows.filter(row => row.state === "attended").length);
</script>

<Section title="This week's plan" note={`${attended} of ${rows.length} attended`}>
  <div>
    {#each rows as row (activityKey(row.activity))}
      {const view = $derived(attendanceViewOf(row))}
      <ListRow variant="compact">
        <div class="dashboard-plan-week-row">
          <span class="dashboard-plan-week-when">
            <Text variant="emphasis">{formatShortDate(row.activity.date)}</Text>
          </span>
          <span class="dashboard-plan-week-what">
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
            <Text variant="meta">{ATTENDANCE_STATUS_LABELS[row.activity.status]}</Text>
          </span>
          {#if view.kind === "editable"}
            <div class="dashboard-plan-week-actions">
              <AttendanceActions
                {view}
                onChoose={status => onChangeAttendance(row.activity, status)}
              />
            </div>
          {/if}
        </div>
      </ListRow>
    {/each}
  </div>
</Section>
