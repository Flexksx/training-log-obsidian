<script lang="ts">
  import { setIcon } from "obsidian";

  let { name }: { name: string } = $props();
  let container: HTMLSpanElement | undefined = $state();

  $effect(() => {
    if (container) {
      container.replaceChildren();
      setIcon(container, name);
    }
  });
</script>

<span bind:this={container}></span>
