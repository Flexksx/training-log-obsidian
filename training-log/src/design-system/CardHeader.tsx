import type { ReactNode } from "react";

type CardHeaderProps = { onClick?: () => void; children: ReactNode };

export const CardHeader = ({ onClick, children }: CardHeaderProps) => {
  const className = onClick
    ? "ds-card-header ds-card-header-clickable"
    : "ds-card-header";
  return onClick ? (
    <button type="button" className={className} onClick={onClick}>
      {children}
    </button>
  ) : (
    <div className={className}>{children}</div>
  );
};
