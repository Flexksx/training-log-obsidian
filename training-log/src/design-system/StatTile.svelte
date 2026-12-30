<script lang="ts">
  import type { Snippet } from "svelte";
  import Card from "./Card.svelte";
  import Text from "./Text.svelte";

  type StatTileProps = {
    label: string;
    value: string;
    unit?: string;
    detail: string;
    children?: Snippet;
  };

  let { label, value, unit, detail, children }: StatTileProps = $props();
</script>

<Card variant="tile">
  <Text variant="caption">{label}</Text>
  <div class="ds-stat-tile-value">
    <span>
      {value}{#if unit}<small class="ds-stat-tile-unit">{unit}</small>{/if}
    </span>
  </div>
  {@render children?.()}
  <Text variant="caption">{detail}</Text>
</Card>
