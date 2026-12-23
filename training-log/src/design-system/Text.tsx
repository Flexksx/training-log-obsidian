import type { ReactNode } from "react";

type TextVariant =
  | "title"
  | "body"
  | "muted"
  | "meta"
  | "caption"
  | "note"
  | "label"
  | "faint"
  | "strong"
  | "emphasis"
  | "truncate"
  | "axis"
  | "axis-muted"
  | "readout"
  | "error";

type TextProps = { variant: TextVariant; children: ReactNode };

export const Text = ({ variant, children }: TextProps) => (
  <span className={`ds-text ds-text-${variant}`}>{children}</span>
);
