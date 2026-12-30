<script lang="ts" generics="Value extends string">
  import type { Snippet } from "svelte";

  type Option = { value: Value; label: string; icon?: Snippet };
  type SegmentedControlProps = {
    options: readonly Option[];
    selected: NoInfer<Value>;
    onSelect: (value: Value) => void;
  };

  let { options, selected, onSelect }: SegmentedControlProps = $props();
</script>

<fieldset class="ds-segmented-control">
  {#each options as option (option.value)}
    <button
      type="button"
      class="ds-segmented-option"
      aria-pressed={option.value === selected}
      onclick={() => onSelect(option.value)}
    >
      {@render option.icon?.()}
      {option.label}
    </button>
  {/each}
</fieldset>
