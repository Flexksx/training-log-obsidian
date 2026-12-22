<script lang="ts">
  import { Notice } from "obsidian";
  import Button from "../../design-system/Button.svelte";
  import Card from "../../design-system/Card.svelte";
  import CardBody from "../../design-system/CardBody.svelte";
  import CardHeader from "../../design-system/CardHeader.svelte";
  import ListRow from "../../design-system/ListRow.svelte";
  import SegmentedControl from "../../design-system/SegmentedControl.svelte";
  import Stepper from "../../design-system/Stepper.svelte";
  import Text from "../../design-system/Text.svelte";
  import { formatSet, formatShortSet } from "../../domains/workout/adapter/set-format.ts";
  import type { ExerciseSet } from "../../domains/workout/domain/exercise-set.ts";
  import type { Exercise } from "../../domains/workout/domain/session.ts";
  import { formatDayMonth } from "../format.ts";
  import {
    type Draft,
    type DraftField,
    KIND_FIELDS,
    KIND_OPTIONS,
    missingInputMessage,
    seedDraft,
    setFromDraft,
    withField,
  } from "./draft.ts";
  import { summarizeSets } from "./set-summary.ts";

  type PreviousSets = { date: string; sets: readonly ExerciseSet[] };

  let {
    exercise,
    isActive,
    previous,
    savedDraft,
    onSaveDraft,
    onSelect,
    onLogSet,
    onDeleteSet,
  }: {
    exercise: Exercise;
    isActive: boolean;
    previous?: PreviousSets;
    savedDraft?: Readonly<Draft>;
    onSaveDraft: (draft: Readonly<Draft>) => void;
    onSelect: () => void;
    onLogSet: (set: ExerciseSet) => void;
    onDeleteSet: (setIndex: number) => void;
  } = $props();

  const draft = $derived(savedDraft ?? seedDraft(exercise.name, exercise.lastSet(), previous?.sets[0]));
  const fields = $derived(KIND_FIELDS[draft.kind]);

  const setField = (field: DraftField, value: number | null) => onSaveDraft(withField(draft, field, value));

  const logSet = () => {
    const set = setFromDraft(draft);
    if (set) {
      onLogSet(set);
      return;
    }
    new Notice(missingInputMessage(draft.kind));
  };
</script>


<Card variant={isActive ? "selected" : "panel"}>
  {#if isActive}
    <CardHeader>
      <Text variant="title">{exercise.name}</Text>
      <Text variant="meta">{summarizeSets(exercise.sets)}</Text>
    </CardHeader>
    <CardBody>
      {#if previous}
        <Text variant="muted">
          Last time, {formatDayMonth(previous.date)}: {previous.sets.map(formatShortSet).join("  ·  ")}
        </Text>
      {/if}

      {#if exercise.hasSets}
        <div>
          {#each exercise.sets as set, index (index)}
            <ListRow variant="compact">
              <div class="set">
                <span class="number"><Text variant="faint">{index + 1}</Text></span>
                <span class="description">{formatSet(set)}</span>
                <Button variant="icon" aria-label="Delete set" onclick={() => onDeleteSet(index)}>✕</Button>
              </div>
            </ListRow>
          {/each}
        </div>
      {/if}

      <SegmentedControl
        options={KIND_OPTIONS}
        selected={draft.kind}
        onselect={kind => onSaveDraft({ ...draft, kind })}
      />

      <div class="entry" class:single={fields.length === 1}>
        {#each fields as { label, field, step } (field)}
          <Stepper {label} {step} bind:value={() => draft[field], value => setField(field, value)} />
        {/each}
        <div class="log">
          <Button variant="primary" onclick={logSet}>Log set {exercise.sets.length + 1}</Button>
        </div>
      </div>
    </CardBody>
  {:else}
    <CardHeader onclick={onSelect}>
      <Text variant="title">{exercise.name}</Text>
      <Text variant="meta">{summarizeSets(exercise.sets)}</Text>
    </CardHeader>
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
  .log {
    grid-column: 1 / -1;
  }
  @container (min-width: 520px) {
    .entry {
      grid-template-columns: 1fr 1fr auto;
      align-items: end;
    }
    .single {
      grid-template-columns: 1fr auto;
    }
    .log {
      grid-column: auto;
    }
  }
</style>
