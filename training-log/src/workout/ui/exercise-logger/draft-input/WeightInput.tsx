import { Stepper } from "../../../../design-system/Stepper.tsx";
import { Weight } from "../../../../domains/shared/weight.ts";

const KILOGRAM_STEP = 2.5;
const KILOGRAM_UNIT = "kg";

type WeightInputProps = {
  value: Weight | undefined;
  onChange: (value: Weight | undefined) => void;
};

export const WeightInput = ({ value, onChange }: WeightInputProps) => (
  <Stepper
    label="Weight (kg)"
    step={KILOGRAM_STEP}
    value={value?.amount ?? null}
    onChange={value => onChange(Weight.parse(value, KILOGRAM_UNIT))}
  />
);
