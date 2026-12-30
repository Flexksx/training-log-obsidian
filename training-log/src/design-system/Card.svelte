<script lang="ts">
  import type { Snippet } from "svelte";

  type CardVariant = "tile" | "panel" | "selected";
  type CardProps = { variant: CardVariant; children: Snippet };

  let { variant, children }: CardProps = $props();
</script>

<div class={`ds-card ds-card-${variant}`}>{@render children()}</div>
