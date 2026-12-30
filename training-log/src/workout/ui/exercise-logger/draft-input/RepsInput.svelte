<script lang="ts">
  import Stepper from "../../../../design-system/Stepper.svelte";
  import { RepsCount } from "../../../../domains/shared/reps-count.ts";

  const REP_STEP = 1;

  type RepsInputProps = {
    value: RepsCount | undefined;
    onChange: (value: RepsCount | undefined) => void;
  };

  let { value, onChange }: RepsInputProps = $props();
</script>

<Stepper
  label="Reps"
  step={REP_STEP}
  value={value?.value ?? null}
  onChange={next => onChange(RepsCount.parse(next))}
/>
