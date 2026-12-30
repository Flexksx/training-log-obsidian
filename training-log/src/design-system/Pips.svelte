<script lang="ts">
  let { filled }: { filled: readonly boolean[] } = $props();
</script>

<div class="ds-pips" aria-hidden="true">
  {#each filled as isFilled}
    <span class={["ds-pips-pip", isFilled && "ds-pips-filled"]}></span>
  {/each}
</div>
