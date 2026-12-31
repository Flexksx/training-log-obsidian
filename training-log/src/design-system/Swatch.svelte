<script lang="ts">
  import type { SwatchVariant } from "./types.ts";

  type SwatchProps = { variant: SwatchVariant; size: "fill" | "key"; marked?: boolean };

  let { variant, size, marked }: SwatchProps = $props();
</script>

<i
  class={[
    `ds-swatch ds-swatch-${variant} ds-swatch-${size}`,
    marked && "ds-swatch-marked",
  ]}
></i>
