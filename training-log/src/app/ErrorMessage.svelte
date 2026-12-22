<script lang="ts">
  import Text from "../design-system/Text.svelte";
  import Theme from "../design-system/Theme.svelte";

  let { message }: { message: string } = $props();
</script>

<Theme>
  <Text variant="error">{message}</Text>
</Theme>
