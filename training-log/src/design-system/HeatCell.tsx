import { Swatch } from "./Swatch.tsx";
import type { SwatchVariant } from "./types.ts";

type HeatCellProps = {
  variant: SwatchVariant;
  marked: boolean;
  label: string;
  onSelect: () => void;
};

export const HeatCell = ({ variant, marked, label, onSelect }: HeatCellProps) => (
  <button
    type="button"
    className="ds-heat-cell"
    title={label}
    aria-label={label}
    onClick={onSelect}
    onMouseEnter={onSelect}
  >
    <Swatch variant={variant} size="fill" marked={marked} />
  </button>
);
