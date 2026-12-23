import { Stepper } from "../../../../design-system/Stepper.tsx";
import { Weight } from "../../../../domains/shared/weight.ts";

const KILOGRAM_STEP = 2.5;
const KILOGRAM_UNIT = "kg";

type WeightInputProps<Result> = {
  value: Weight | undefined;
  onChange: (value: Weight | undefined) => Result;
};

export const WeightInput = <Result,>({ value, onChange }: WeightInputProps<Result>) => (
  <Stepper
    label="Weight (kg)"
    step={KILOGRAM_STEP}
    value={value?.amount ?? null}
    onChange={value => onChange(Weight.parse(value, KILOGRAM_UNIT))}
  />
);
