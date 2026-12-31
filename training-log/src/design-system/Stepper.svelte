<script lang="ts">
  import { untrack } from "svelte";
  import Button from "./Button.svelte";
  import Text from "./Text.svelte";

  const ROUNDING = 100;

  const parseInput = (text: string): number | null => {
    if (text === "") {
      return null;
    }
    const value = Number(text);
    return Number.isNaN(value) ? null : value;
  };

  type StepperProps = {
    label: string;
    step: number;
    value: number | null;
    onChange: (value: number | null) => void;
  };

  let { label, step, value, onChange }: StepperProps = $props();
  const id = $props.id();
  let input = $state<HTMLInputElement>();
  const initialValue = untrack(() => (value === null ? "" : String(value)));

  $effect(() => {
    const next = value;
    if (input && parseInput(input.value) !== next) {
      input.value = next === null ? "" : String(next);
    }
  });

  const nudge = (delta: number) => {
    const next = Math.max(0, Math.round(((value ?? 0) + delta) * ROUNDING) / ROUNDING);
    onChange(next);
  };
</script>

<div class="ds-stepper">
  <label for={id}>
    <Text variant="label">{label}</Text>
  </label>
  <div class="ds-stepper-row">
    <Button
      variant="stepper"
      ariaLabel={`Decrease ${label}`}
      onClick={() => nudge(-step)}
    >
      −
    </Button>
    <input
      bind:this={input}
      {id}
      class="ds-stepper-input"
      type="number"
      inputmode="decimal"
      step="any"
      defaultValue={initialValue}
      oninput={event => onChange(parseInput(event.currentTarget.value))}
    />
    <Button
      variant="stepper"
      ariaLabel={`Increase ${label}`}
      onClick={() => nudge(step)}
    >
      +
    </Button>
  </div>
</div>
