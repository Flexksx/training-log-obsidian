<script lang="ts">
  import type { Snippet } from "svelte";

  type ChipVariant = "default" | "primary";
  type ChipProps = {
    variant: ChipVariant;
    onClick: () => void;
    children: Snippet;
  };

  const CLASS_BY_VARIANT: Record<ChipVariant, string> = {
    default: "ds-tag",
    primary: "ds-tag ds-tag-primary",
  };

  let { variant, onClick, children }: ChipProps = $props();
</script>

<button type="button" class={CLASS_BY_VARIANT[variant]} onclick={onClick}>
  {@render children()}
</button>
