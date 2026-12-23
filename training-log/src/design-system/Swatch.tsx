import type { SwatchVariant } from "./types.ts";

type SwatchProps = { variant: SwatchVariant; size: "fill" | "key"; marked?: boolean };

export const Swatch = ({ variant, size, marked }: SwatchProps) => (
  <i
    className={`ds-swatch ds-swatch-${variant} ds-swatch-${size}${marked ? " ds-swatch-marked" : ""}`}
  />
);
