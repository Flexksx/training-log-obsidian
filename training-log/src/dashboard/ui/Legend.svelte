<script lang="ts">
  import Swatch from "../../design-system/Swatch.svelte";
  import Text from "../../design-system/Text.svelte";
  import type { SwatchVariant } from "../../design-system/types.ts";

  type LegendEntry = { variant: SwatchVariant; label: string };

  let { entries }: { entries: readonly LegendEntry[] } = $props();
</script>

<div class="dashboard-legend">
  {#each entries as entry (entry.label)}
    <span class="dashboard-legend-key">
      <Swatch variant={entry.variant} size="key" />
      <Text variant="caption">{entry.label}</Text>
    </span>
  {/each}
</div>
