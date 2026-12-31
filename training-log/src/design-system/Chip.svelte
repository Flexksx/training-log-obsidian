<script lang="ts">
  import type { Snippet } from "svelte";

  type ChipVariant = "default" | "primary";
  type ChipProps = {
    variant: ChipVariant;
    onClick: () => void;
    children: Snippet;
    disabled?: boolean;
  };

  const CLASS_BY_VARIANT: Record<ChipVariant, string> = {
    default: "ds-tag",
    primary: "ds-tag ds-tag-primary",
  };

  let { variant, onClick, children, disabled = false }: ChipProps = $props();
</script>

<button type="button" class={CLASS_BY_VARIANT[variant]} onclick={onClick} {disabled}>
  {@render children()}
</button>
