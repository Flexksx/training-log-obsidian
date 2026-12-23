import type { ReactNode } from "react";

type TextVariant =
  | "title"
  | "body"
  | "muted"
  | "meta"
  | "caption"
  | "note"
  | "label"
  | "eyebrow"
  | "faint"
  | "strong"
  | "emphasis"
  | "truncate"
  | "axis"
  | "axis-muted"
  | "readout"
  | "tally"
  | "tally-none"
  | "delta"
  | "delta-active"
  | "error";

type TextProps = { variant: TextVariant; children: ReactNode };

export const Text = ({ variant, children }: TextProps) => (
  <span className={`ds-text ds-text-${variant}`}>{children}</span>
);
