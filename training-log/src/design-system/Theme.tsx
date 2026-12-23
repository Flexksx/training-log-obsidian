import type { ReactNode } from "react";

export const Theme = ({ children }: { children: ReactNode }) => (
  <div className="ds-theme">{children}</div>
);
