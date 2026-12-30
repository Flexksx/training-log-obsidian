<script lang="ts">
  import type { Series } from "./types.ts";

  const PERCENT = 100;
  type Segment = { series: Series; weight: number };
  type StackedColumnProps = { fraction: number; segments: readonly Segment[] };

  let { fraction, segments }: StackedColumnProps = $props();
</script>

<div class="ds-stacked-column">
  <div class="ds-stacked-column-stack" style:height={`${fraction * PERCENT}%`}>
    {#each segments as segment (segment.series)}
      <span
        class={`ds-stacked-column-segment ds-stacked-column-${segment.series}`}
        style:flex-grow={segment.weight}
      ></span>
    {/each}
  </div>
</div>
