<script lang="ts">
  import type { Snippet } from "svelte";
  import Button from "../../../design-system/Button.svelte";
  import Card from "../../../design-system/Card.svelte";
  import CardBody from "../../../design-system/CardBody.svelte";
  import CardHeader from "../../../design-system/CardHeader.svelte";
  import ListRow from "../../../design-system/ListRow.svelte";
  import SegmentedControl from "../../../design-system/SegmentedControl.svelte";
  import Stepper from "../../../design-system/Stepper.svelte";
  import Text from "../../../design-system/Text.svelte";
  import type { ExerciseLog } from "../../core/domain/workout.ts";
  import { describeSet } from "../../set-description.ts";
  import {
    type Draft,
    KIND_FIELDS,
    KIND_OPTIONS,
    withField,
  } from "./draft.ts";
  import type { ExercisePanel } from "./exercise-panel.ts";
  import { summarizeSets } from "./set-summary.ts";

  let { exercise, panel }: {
    exercise: ExerciseLog;
    panel: ExercisePanel;
  } = $props();
</script>

{#snippet setForm(draft: Readonly<Draft>, changeDraft: (next: Readonly<Draft>) => void, actions: Snippet)}
  {@const fields = KIND_FIELDS[draft.kind]}
  <SegmentedControl
    options={KIND_OPTIONS}
    selected={draft.kind}
    onselect={kind => changeDraft({ ...draft, kind })}
  />

  <div class="entry" class:single={fields.length === 1}>
    {#each fields as { label, field, step } (field)}
      <Stepper {label} {step} bind:value={() => draft[field], value => changeDraft(withField(draft, field, value))} />
    {/each}
    <div class="actions">{@render actions()}</div>
  </div>
{/snippet}

<Card variant={panel.kind === "collapsed" ? "panel" : "selected"}>
  {#if panel.kind === "collapsed"}
    <CardHeader onclick={panel.select}>
      <Text variant="title">{exercise.key.name}</Text>
      <Text variant="meta">{summarizeSets(exercise.sets)}</Text>
    </CardHeader>
  {:else}
    <CardHeader>
      <Text variant="title">{exercise.key.name}</Text>
      <Text variant="meta">{summarizeSets(exercise.sets)}</Text>
    </CardHeader>
    <CardBody>
      {#if exercise.sets.length > 0}
        <div>
          {#each exercise.sets as set, index (index)}
            <ListRow variant="compact">
              <div class="set">
                <span class="number"><Text variant="faint">{index + 1}</Text></span>
                {#if panel.kind === "appending"}
                  {@const actions = panel.rowActions(index)}
                  <span class="description">
                    <Button variant="link" aria-label={`Edit set ${index + 1}: ${describeSet(set)}`} onclick={actions.edit}>
                      {describeSet(set)}
                    </Button>
                  </span>
                  <Button variant="icon" aria-label={`Remove set ${index + 1}`} onclick={actions.remove}>×</Button>
                {:else}
                  <span class="description">{describeSet(set)}</span>
                {/if}
              </div>
            </ListRow>
          {/each}
        </div>
      {/if}

      {#if panel.kind === "appending"}
        {#snippet appendActions()}
          <Button variant="primary" onclick={panel.submit}>Log set {exercise.sets.length + 1}</Button>
        {/snippet}
        {@render setForm(panel.draft, panel.changeDraft, appendActions)}
      {:else if panel.kind === "editing-set"}
        {#snippet editActions()}
          <Button variant="link" onclick={panel.cancel}>Cancel</Button>
          <Button variant="primary" onclick={panel.submit}>Save set {panel.number}</Button>
        {/snippet}
        {@render setForm(panel.draft, panel.changeDraft, editActions)}
      {:else if panel.kind === "saving-set"}
        <Text variant="muted">Saving set {panel.number}…</Text>
      {/if}
    </CardBody>
  {/if}
</Card>

<style>
  @media (hover: none) and (pointer: coarse) and (prefers-reduced-motion: no-preference) {
    .set {
      animation: set-appear 180ms ease-out both;
    }
    @keyframes set-appear {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
    }
  }
  .set {
    display: flex;
    align-items: center;
    gap: var(--ds-space-m);
  }
  .number {
    width: 1.5em;
    text-align: right;
  }
  .description {
    flex: 1;
  }
  .entry {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--ds-space-s);
  }
  .single {
    grid-template-columns: 1fr;
  }
  .actions {
    grid-column: 1 / -1;
    display: flex;
    gap: var(--ds-space-s);
  }
  @container (min-width: 520px) {
    .entry {
      grid-template-columns: 1fr 1fr auto;
      align-items: end;
    }
    .single {
      grid-template-columns: 1fr auto;
    }
    .actions {
      grid-column: auto;
    }
  }
</style>
