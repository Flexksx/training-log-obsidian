import type { ReactNode } from "react";

type CardVariant = "tile" | "panel" | "selected";

type CardProps = { variant: CardVariant; children: ReactNode };

export const Card = ({ variant, children }: CardProps) => (
  <div className={`ds-card ds-card-${variant}`}>{children}</div>
);
