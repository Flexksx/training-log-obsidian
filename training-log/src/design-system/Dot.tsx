import type { Series } from "./types.ts";

export const Dot = ({ series }: { series: Series }) => (
  <i className={`ds-dot ds-dot-${series}`} />
);
