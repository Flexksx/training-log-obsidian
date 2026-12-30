<script lang="ts">
  import { withReps } from "./draft.ts";
  import RepsInput from "./RepsInput.svelte";
  import type { BodyweightDraft, Draft } from "./types.ts";

  type BodyweightDraftInputProps = {
    draft: Readonly<BodyweightDraft>;
    changeDraft: (draft: BodyweightDraft) => Readonly<Draft>;
  };

  let { draft, changeDraft }: BodyweightDraftInputProps = $props();
</script>

<RepsInput
  value={draft.repCount}
  onChange={repCount => changeDraft(withReps(draft, repCount))}
/>
