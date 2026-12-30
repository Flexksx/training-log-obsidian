<script lang="ts">
  import Section from "../../design-system/Section.svelte";
  import StackedColumn from "../../design-system/StackedColumn.svelte";
  import Text from "../../design-system/Text.svelte";
  import { ACTIVITIES } from "../../domains/activity/activities.ts";
  import { totalDuration, weeklyEnergy } from "../../domains/activity/energy.ts";
  import type { Visit } from "../../domains/activity/visit.ts";
  import type { IsoDate } from "../../domains/shared/iso-date.ts";
  import { formatCount, formatDayMonth } from "../format.ts";
  import { SERIES_OF_ACTIVITY } from "../series.ts";
  import Legend from "./Legend.svelte";
  import {
    describeWeek,
    scaleOf,
    segmentsOf,
    summarizeWeek,
    WEEK_COUNT,
  } from "./weekly-energy.ts";

  const LEGEND_ENTRIES = ACTIVITIES.map(activity => ({
    variant: SERIES_OF_ACTIVITY[activity.key],
    label: activity.label,
  }));

  let { visits, today }: { visits: readonly Visit[]; today: IsoDate } = $props();
  const weeks = $derived(weeklyEnergy(visits, today, WEEK_COUNT));
  const scale = $derived(scaleOf(weeks));
</script>

{#if weeks.length}
  <Section title="Time and calories" note="per week, from the watch">
    <div class="app-weekly-energy-summary">
      <span>
        <Text variant="strong">{"This week "}</Text>
        <Text variant="muted">{summarizeWeek(weeks.at(-1))}</Text>
      </span>
      <span>
        <Text variant="strong">{"Last week "}</Text>
        <Text variant="muted">{summarizeWeek(weeks.at(-2))}</Text>
      </span>
    </div>
    <div class="app-weekly-energy-columns" style:--columns={WEEK_COUNT}>
      {#each weeks as week (week.weekStart.value)}
        {const total = $derived(totalDuration(week))}
        {const description = $derived(describeWeek(week))}
        <div
          class="app-weekly-energy-column"
          role="img"
          title={description}
          aria-label={description}
        >
          <Text variant="readout">{total.seconds ? total.format() : "–"}</Text>
          <StackedColumn fraction={total.seconds / scale} segments={segmentsOf(week)} />
          <span class="app-weekly-energy-kilocalories">
            <Text variant="axis-muted">
              {week.kilocalories.amount ? formatCount(week.kilocalories.amount) : ""}
            </Text>
          </span>
          <Text variant="axis">{formatDayMonth(week.weekStart)}</Text>
        </div>
      {/each}
    </div>
    <div class="app-weekly-energy-foot">
      <Text variant="note">Bar is time. Number under it is kcal.</Text>
      <Legend entries={LEGEND_ENTRIES} />
    </div>
  </Section>
{/if}
