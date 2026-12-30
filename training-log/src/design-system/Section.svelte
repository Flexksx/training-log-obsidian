<script lang="ts">
  import type { Snippet } from "svelte";
  import Text from "./Text.svelte";

  type SectionProps = { title: string; note?: string; children: Snippet };

  let { title, note, children }: SectionProps = $props();
</script>

<section class="ds-section">
  <header class="ds-section-header">
    <h3 class="ds-section-title">{title}</h3>
    {#if note}
      <Text variant="note">{note}</Text>
    {/if}
  </header>
  {@render children()}
</section>
