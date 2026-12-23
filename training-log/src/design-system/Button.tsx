import type { ReactNode } from "react";

export type ButtonVariant = "primary" | "stepper" | "dashed" | "link" | "icon";

const CLASS_BY_VARIANT: Record<ButtonVariant, string> = {
  primary: "mod-cta ds-button-block",
  stepper: "",
  dashed: "ds-button-dashed",
  link: "ds-button-link",
  icon: "clickable-icon",
};

type ButtonProps = {
  variant: ButtonVariant;
  children: ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
};

export const Button = ({ variant, children, onClick, ariaLabel }: ButtonProps) => (
  <button
    type="button"
    className={CLASS_BY_VARIANT[variant]}
    onClick={onClick}
    aria-label={ariaLabel}
  >
    {children}
  </button>
);
