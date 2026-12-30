<script lang="ts">
  import type { Component } from "svelte";
  import type { ExerciseSetKind } from "../../../core/domain/workout.ts";
  import BodyweightDraftInput from "./BodyweightDraftInput.svelte";
  import TimedDraftInput from "./TimedDraftInput.svelte";
  import type { Draft } from "./types.ts";
  import WeightDraftInput from "./WeightDraftInput.svelte";

  type DraftInputProps = {
    draft: Readonly<Draft>;
    changeDraft: (draft: Readonly<Draft>) => Readonly<Draft>;
  };

  type DraftInputFor<DraftType extends Draft> = Component<{
    draft: Readonly<DraftType>;
    changeDraft: (draft: Readonly<DraftType>) => Readonly<Draft>;
  }>;

  const draftInputs: {
    [Kind in ExerciseSetKind]: DraftInputFor<Extract<Draft, { kind: Kind }>>;
  } = {
    weight: WeightDraftInput,
    bodyweight: BodyweightDraftInput,
    timed: TimedDraftInput,
  };

  let { draft, changeDraft }: DraftInputProps = $props();
  const Input = $derived(
    draftInputs[draft.kind] as Component<DraftInputProps>,
  );
</script>

<Input {draft} {changeDraft} />
