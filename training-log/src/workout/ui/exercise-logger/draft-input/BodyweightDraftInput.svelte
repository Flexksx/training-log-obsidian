<script lang="ts">
  import { withReps } from "./draft.ts";
  import RepsInput from "./RepsInput.svelte";
  import type { BodyweightDraft, DraftInputProps } from "./types.ts";

  let { draft, changeDraft }: DraftInputProps<BodyweightDraft> = $props();
</script>

<RepsInput
  value={draft.repCount}
  onChange={repCount => changeDraft(withReps(draft, repCount))}
/>
