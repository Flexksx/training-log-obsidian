<script lang="ts">
  import type { Snippet } from "svelte";
  import type { MouseEventHandler } from "svelte/elements";

  type ListRowProps = {
    variant: "roomy" | "compact";
    href?: string;
    onClick?: MouseEventHandler<HTMLAnchorElement>;
    children: Snippet;
  };

  let { variant, href, onClick, children }: ListRowProps = $props();
  const className = $derived(`ds-list-row ds-list-row-${variant}`);
</script>

{#if href}
  <a class={`${className} ds-list-row-link`} {href} onclick={onClick}>
    {@render children()}
  </a>
{:else}
  <div class={className}>{@render children()}</div>
{/if}
