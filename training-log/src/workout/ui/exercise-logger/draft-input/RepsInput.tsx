import { Stepper } from "../../../../design-system/Stepper.tsx";
import { RepsCount } from "../../../../domains/shared/reps-count.ts";

const REP_STEP = 1;

type RepsInputProps = {
  value: RepsCount | undefined;
  onChange: (value: RepsCount | undefined) => void;
};

export const RepsInput = ({ value, onChange }: RepsInputProps) => (
  <Stepper
    label="Reps"
    step={REP_STEP}
    value={value?.value ?? null}
    onChange={value => onChange(RepsCount.parse(value))}
  />
);
