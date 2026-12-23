import { Stepper } from "../../../../design-system/Stepper.tsx";

const SECOND_STEP = 5;

type SecondsInputProps = {
  value: number | null;
  onChange: (value: number | null) => void;
};

export const SecondsInput = ({ value, onChange }: SecondsInputProps) => (
  <Stepper label="Sec" step={SECOND_STEP} value={value} onChange={onChange} />
);
