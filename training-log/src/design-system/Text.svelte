<script lang="ts">
  import type { Snippet } from "svelte";

  type TextVariant =
    | "title"
    | "body"
    | "muted"
    | "meta"
    | "caption"
    | "note"
    | "label"
    | "faint"
    | "strong"
    | "emphasis"
    | "truncate"
    | "axis"
    | "axis-muted"
    | "readout"
    | "error";

  type TextProps = { variant: TextVariant; children: Snippet };

  let { variant, children }: TextProps = $props();
</script>

<span class={`ds-text ds-text-${variant}`}>{@render children()}</span>
