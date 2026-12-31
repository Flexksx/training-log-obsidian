<script lang="ts">
  import type { Snippet } from "svelte";

  type CardHeaderProps = { onClick?: () => void; children: Snippet };

  let { onClick, children }: CardHeaderProps = $props();
</script>

{#if onClick}
  <button
    type="button"
    class="ds-card-header ds-card-header-clickable"
    onclick={onClick}
  >
    {@render children()}
  </button>
{:else}
  <div class="ds-card-header">{@render children()}</div>
{/if}
