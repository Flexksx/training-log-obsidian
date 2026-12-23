import { useEffect, useId, useRef } from "react";
import { Button } from "./Button.tsx";
import { Text } from "./Text.tsx";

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

export const Stepper = ({ label, step, value, onChange }: StepperProps) => {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const element = input.current;
    if (element !== null && parseInput(element.value) !== value) {
      element.value = value === null ? "" : String(value);
    }
  }, [value]);

  const nudge = (delta: number) => {
    const next = Math.max(0, Math.round(((value ?? 0) + delta) * ROUNDING) / ROUNDING);
    onChange(next);
  };

  return (
    <div className="ds-stepper">
      <label htmlFor={id}>
        <Text variant="label">{label}</Text>
      </label>
      <div className="ds-stepper-row">
        <Button
          variant="stepper"
          ariaLabel={`Decrease ${label}`}
          onClick={() => nudge(-step)}
        >
          −
        </Button>
        <input
          ref={input}
          id={id}
          className="ds-stepper-input"
          type="number"
          inputMode="decimal"
          step="any"
          defaultValue={value === null ? "" : String(value)}
          onChange={event => onChange(parseInput(event.target.value))}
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
  );
};
