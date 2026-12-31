<script lang="ts">
  import type { KeyboardEventHandler } from "svelte/elements";

  type SearchFieldProps = {
    value: string;
    placeholder: string;
    focusOnMount: boolean;
    onChange: (value: string) => void;
    onKeyDown: KeyboardEventHandler<HTMLInputElement>;
  };

  let { value, placeholder, focusOnMount, onChange, onKeyDown }: SearchFieldProps =
    $props();
  let input = $state<HTMLInputElement>();

  $effect(() => {
    if (focusOnMount) {
      input?.focus();
    }
  });
</script>

<input
  bind:this={input}
  type="search"
  class="ds-search-field"
  {placeholder}
  bind:value={() => value, next => onChange(next)}
  onkeydown={onKeyDown}
/>
