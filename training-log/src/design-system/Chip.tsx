import type { ReactNode } from "react";

type ChipVariant = "default" | "primary";

type ChipProps = {
  variant: ChipVariant;
  onClick: () => void;
  children: ReactNode;
};

export const Chip = ({ variant, onClick, children }: ChipProps) => (
  <button type="button" className={`ds-chip ds-chip-${variant}`} onClick={onClick}>
    {children}
  </button>
);
