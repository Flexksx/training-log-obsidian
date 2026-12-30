<script lang="ts">
  import type { Series } from "./types.ts";

  let { series }: { series: Series } = $props();
</script>

<i class={`ds-dot ds-dot-${series}`}></i>
