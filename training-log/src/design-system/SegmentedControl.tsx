import type { ReactNode } from "react";

type Option<Value extends string> = { value: Value; label: string; icon?: ReactNode };

type SegmentedControlProps<Value extends string> = {
  options: readonly Option<Value>[];
  selected: Value;
  onSelect: (value: Value) => void;
};

export const SegmentedControl = <Value extends string>({
  options,
  selected,
  onSelect,
}: SegmentedControlProps<Value>) => (
  <fieldset className="ds-segmented-control">
    {options.map(option => (
      <button
        key={option.value}
        type="button"
        className={
          option.value === selected
            ? "ds-segmented-option ds-segmented-option-selected"
            : "ds-segmented-option"
        }
        aria-pressed={option.value === selected}
        onClick={() => onSelect(option.value)}
      >
        {option.icon}
        {option.label}
      </button>
    ))}
  </fieldset>
);
