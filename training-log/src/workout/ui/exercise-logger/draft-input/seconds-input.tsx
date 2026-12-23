import { Stepper } from "../../../../design-system/Stepper.tsx";

const SECOND_STEP = 5;

type SecondsInputProps<Result> = {
  value: number | null;
  onChange: (value: number | null) => Result;
};

export const SecondsInput = <Result,>({
  value,
  onChange,
}: SecondsInputProps<Result>) => (
  <Stepper label="Sec" step={SECOND_STEP} value={value} onChange={onChange} />
);
