import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "stepper" | "dashed" | "link" | "icon";

type ButtonProps = {
  variant: ButtonVariant;
  children: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
};

export const Button = ({ variant, children, onClick, ariaLabel }: ButtonProps) => (
  <button
    type="button"
    className={`ds-button ds-button-${variant}`}
    onClick={onClick}
    aria-label={ariaLabel}
  >
    {children}
  </button>
);
