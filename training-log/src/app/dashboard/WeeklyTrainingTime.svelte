<script lang="ts">
  import { totalDuration, weeklyTrainingTime } from "../../dashboard/core/index.ts";
  import type { Visit } from "../../dashboard/core/index.ts";
  import Section from "../../design-system/Section.svelte";
  import StackedColumn from "../../design-system/StackedColumn.svelte";
  import Text from "../../design-system/Text.svelte";
  import type { IsoDate } from "../../domains/shared/iso-date.ts";
  import { formatDayMonth } from "../format.ts";
  import { ACTIVITY_LEGEND } from "../series.ts";
  import Legend from "./Legend.svelte";
  import {
    describeWeek,
    scaleOf,
    segmentsOf,
    summarizeWeek,
    WEEK_COUNT,
  } from "./weekly-training-time.ts";

  let { visits, today }: { visits: readonly Visit[]; today: IsoDate } = $props();
  const weeks = $derived(weeklyTrainingTime(visits, today, WEEK_COUNT));
  const scale = $derived(scaleOf(weeks));
</script>

{#if weeks.length}
  <Section title="Weekly training time">
    <div class="app-weekly-training-time-summary">
      <span>
        <Text variant="strong">{"This week "}</Text>
        <Text variant="muted">{summarizeWeek(weeks.at(-1))}</Text>
      </span>
      <span>
        <Text variant="strong">{"Last week "}</Text>
        <Text variant="muted">{summarizeWeek(weeks.at(-2))}</Text>
      </span>
    </div>
    <div class="app-weekly-training-time-columns" style:--columns={WEEK_COUNT}>
      {#each weeks as week (week.weekStart.value)}
        {const total = $derived(totalDuration(week))}
        {const description = $derived(describeWeek(week))}
        <div
          class="app-weekly-training-time-column"
          role="img"
          title={description}
          aria-label={description}
        >
          <Text variant="readout">{total.seconds ? total.format() : "–"}</Text>
          <StackedColumn fraction={total.seconds / scale} segments={segmentsOf(week)} />
          <Text variant="axis">{formatDayMonth(week.weekStart)}</Text>
        </div>
      {/each}
    </div>
    <Legend entries={ACTIVITY_LEGEND} />
  </Section>
{/if}
