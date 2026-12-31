<script lang="ts">
  import type { Component } from "svelte";
  import type { ExerciseSetKind } from "../../../core/domain/workout.ts";
  import BodyweightDraftInput from "./BodyweightDraftInput.svelte";
  import TimedDraftInput from "./TimedDraftInput.svelte";
  import type { Draft, DraftInputProps } from "./types.ts";
  import WeightDraftInput from "./WeightDraftInput.svelte";

  type DraftInputsByKind = {
    [Kind in ExerciseSetKind]: Component<
      DraftInputProps<Extract<Draft, { kind: Kind }>>
    >;
  };

  const draftInputs = {
    weight: WeightDraftInput,
    bodyweight: BodyweightDraftInput,
    timed: TimedDraftInput,
  } satisfies DraftInputsByKind;

  let { draft, changeDraft }: DraftInputProps = $props();
  const Input = $derived(draftInputs[draft.kind] as Component<DraftInputProps>);
</script>

<Input {draft} {changeDraft} />
