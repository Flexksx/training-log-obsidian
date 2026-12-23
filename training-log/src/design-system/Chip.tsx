import type { ReactNode } from "react";

type ChipVariant = "default" | "primary";

type ChipProps = {
  variant: ChipVariant;
  onClick: () => void;
  children: ReactNode;
};

const CLASS_BY_VARIANT: Record<ChipVariant, string> = {
  default: "ds-tag",
  primary: "ds-tag ds-tag-primary",
};

export const Chip = ({ variant, onClick, children }: ChipProps) => (
  <button type="button" className={CLASS_BY_VARIANT[variant]} onClick={onClick}>
    {children}
  </button>
);
