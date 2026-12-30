<script lang="ts">
  import type { Snippet } from "svelte";
  import type { MouseEventHandler } from "svelte/elements";

  type LinkProps = {
    href: string;
    onClick: MouseEventHandler<HTMLAnchorElement>;
    children: Snippet;
  };

  let { href, onClick, children }: LinkProps = $props();
</script>

<a class="ds-link" {href} onclick={onClick}>
  {@render children()}
</a>
