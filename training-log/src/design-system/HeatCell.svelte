<script lang="ts">
  import Swatch from "./Swatch.svelte";
  import type { SwatchVariant } from "./types.ts";

  type HeatCellProps = {
    variant: SwatchVariant;
    marked: boolean;
    label: string;
    onSelect: () => void;
  };

  let { variant, marked, label, onSelect }: HeatCellProps = $props();
</script>

<button
  type="button"
  class="ds-heat-cell"
  title={label}
  aria-label={label}
  onclick={onSelect}
  onmouseenter={onSelect}
>
  <Swatch {variant} size="fill" {marked} />
</button>
