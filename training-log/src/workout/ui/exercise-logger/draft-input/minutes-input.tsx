import { Stepper } from "../../../../design-system/Stepper.tsx";

const MINUTE_STEP = 1;

type MinutesInputProps<Result> = {
  value: number | null;
  onChange: (value: number | null) => Result;
};

export const MinutesInput = <Result,>({
  value,
  onChange,
}: MinutesInputProps<Result>) => (
  <Stepper label="Min" step={MINUTE_STEP} value={value} onChange={onChange} />
);
