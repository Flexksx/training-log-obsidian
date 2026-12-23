import { Stepper } from "../../../../design-system/Stepper.tsx";

const MINUTE_STEP = 1;

type MinutesInputProps = {
  value: number | null;
  onChange: (value: number | null) => void;
};

export const MinutesInput = ({ value, onChange }: MinutesInputProps) => (
  <Stepper label="Min" step={MINUTE_STEP} value={value} onChange={onChange} />
);
