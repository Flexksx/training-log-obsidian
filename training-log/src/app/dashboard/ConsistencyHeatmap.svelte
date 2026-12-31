<script lang="ts">
  import type { ActivityDays } from "../../dashboard/core/index.ts";
  import HeatCell from "../../design-system/HeatCell.svelte";
  import Section from "../../design-system/Section.svelte";
  import Text from "../../design-system/Text.svelte";
  import type { IsoDate } from "../../domains/shared/iso-date.ts";
  import { ACTIVITY_LEGEND } from "../series.ts";
  import {
    cellVariant,
    DAY_LABELS,
    describeDay,
    heatmapDates,
    monthLabels,
  } from "./heatmap.ts";
  import Legend from "./Legend.svelte";

  const LEGEND_ENTRIES = [
    ...ACTIVITY_LEGEND,
    { variant: "mixed" as const, label: "Multiple activities" },
  ];

  type Props = {
    days: ActivityDays;
    today: IsoDate;
    weekCount: number;
  };

  let { days, today, weekCount }: Props = $props();
  let selectedDate = $state<IsoDate>();
  const labels = $derived(monthLabels(today, weekCount));
  const dates = $derived(heatmapDates(today, weekCount));
  const detail = $derived(describeDay(days, selectedDate ?? today));
</script>

<Section title="Consistency" note={`last ${weekCount} weeks`}>
  <div class="app-heatmap" style:--weeks={weekCount}>
    <span></span>
    <div class="app-heatmap-months">
      {#each labels as label}
        <Text variant="axis">{label}</Text>
      {/each}
    </div>
    <div class="app-heatmap-days">
      {#each DAY_LABELS as label}
        <Text variant="axis">{label}</Text>
      {/each}
    </div>
    <div class="app-heatmap-cells">
      {#each dates as date (date.value)}
        <HeatCell
          variant={cellVariant(days.get(date.value))}
          marked={date.equals(today)}
          label={describeDay(days, date)}
          onSelect={() => (selectedDate = date)}
        />
      {/each}
    </div>
  </div>
  <div class="app-heatmap-foot">
    <div class="app-heatmap-detail" aria-live="polite">
      <Text variant="body">{detail}</Text>
    </div>
    <Legend entries={LEGEND_ENTRIES} />
  </div>
</Section>
