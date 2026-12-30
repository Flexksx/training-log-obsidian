<script lang="ts">
  import type { Snippet } from "svelte";
  import Button from "../../../design-system/Button.svelte";
  import Card from "../../../design-system/Card.svelte";
  import CardBody from "../../../design-system/CardBody.svelte";
  import CardHeader from "../../../design-system/CardHeader.svelte";
  import SegmentedControl from "../../../design-system/SegmentedControl.svelte";
  import Text from "../../../design-system/Text.svelte";
  import type { ExerciseLog, ExerciseSetKind } from "../../core/domain/workout.ts";
  import { assertNever } from "../assert-never.ts";
  import type { IconComponent } from "../exercise-logger-props.ts";
  import BodyweightDraftInput from "./draft-input/BodyweightDraftInput.svelte";
  import TimedDraftInput from "./draft-input/TimedDraftInput.svelte";
  import WeightDraftInput from "./draft-input/WeightDraftInput.svelte";
  import type { ExercisePanel } from "./exercise-panel.ts";
  import SetRow, { type SetRowActions } from "./SetRow.svelte";
  import { summarizeSets } from "./set-summary.ts";

  type SetKindOptions = {
    [Kind in ExerciseSetKind]: { value: Kind; label: string; icon: Snippet };
  };
  type FormPanel = Extract<ExercisePanel, { kind: "appending" | "editing-set" }>;

  type ExerciseCardProps = {
    exercise: ExerciseLog;
    panel: ExercisePanel;
    rowActions: (index: number) => SetRowActions;
    Icon: IconComponent;
  };

  let { exercise, panel, rowActions, Icon }: ExerciseCardProps = $props();
</script>

{#snippet header()}
  <Text variant="title">{exercise.key.name}</Text>
  <Text variant="meta">{summarizeSets(exercise.sets)}</Text>
{/snippet}

{#snippet weightIcon()}<Icon name="dumbbell" />{/snippet}
{#snippet bodyweightIcon()}<Icon name="person-standing" />{/snippet}
{#snippet timedIcon()}<Icon name="timer" />{/snippet}

{#snippet setForm(form: FormPanel)}
  {const { draft, changeDraft, selectKind } = $derived(form)}
  {const kindOptions = {
    weight: { value: "weight", label: "Weight", icon: weightIcon },
    bodyweight: { value: "bodyweight", label: "Body weight", icon: bodyweightIcon },
    timed: { value: "timed", label: "Time", icon: timedIcon },
  } satisfies SetKindOptions}

  <SegmentedControl
    options={Object.values(kindOptions)}
    selected={draft.kind}
    onSelect={selectKind}
  />
  <div class={[
    "exercise-card-entry",
    { "exercise-card-single": draft.kind === "bodyweight" },
  ]}>
    {#if draft.kind === "weight"}
      <WeightDraftInput {draft} {changeDraft} />
    {:else if draft.kind === "bodyweight"}
      <BodyweightDraftInput {draft} {changeDraft} />
    {:else if draft.kind === "timed"}
      <TimedDraftInput {draft} {changeDraft} />
    {:else}
      {assertNever(draft)}
    {/if}
    <div class="exercise-card-actions">
      {#if form.kind === "appending"}
        <Button variant="primary" onClick={form.submit}>
          Log set {exercise.sets.length + 1}
        </Button>
      {:else}
        <Button variant="link" onClick={form.cancel}>Cancel</Button>
        <Button variant="primary" onClick={form.submit}>Save set {form.number}</Button>
      {/if}
    </div>
  </div>
{/snippet}

{#if panel.kind === "collapsed"}
  <Card variant="panel">
    <CardHeader onClick={panel.select} children={header} />
  </Card>
{:else}
  <Card variant="selected">
    <CardHeader children={header} />
    <CardBody>
      {#if exercise.sets.length > 0}
        <div>
          {#each exercise.sets as set, index (index)}
            {#if panel.kind === "appending"}
              <SetRow
                kind="editable"
                number={index + 1}
                {set}
                actions={rowActions(index)}
                {Icon}
              />
            {:else}
              <SetRow kind="readonly" number={index + 1} {set} {Icon} />
            {/if}
          {/each}
        </div>
      {/if}
      {#if panel.kind === "saving-set"}
        <Text variant="muted">Saving set {panel.number}…</Text>
      {:else if panel.kind === "appending" || panel.kind === "editing-set"}
        {@render setForm(panel)}
      {:else}
        {assertNever(panel)}
      {/if}
    </CardBody>
  </Card>
{/if}
