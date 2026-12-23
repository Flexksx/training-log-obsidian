import { Swatch } from "../../design-system/Swatch.tsx";
import { Text } from "../../design-system/Text.tsx";
import type { SwatchVariant } from "../../design-system/types.ts";

type LegendEntry = { variant: SwatchVariant; label: string };

export const Legend = ({ entries }: { entries: readonly LegendEntry[] }) => (
  <div className="app-legend">
    {entries.map(entry => (
      <span key={entry.label} className="app-legend-key">
        <Swatch variant={entry.variant} size="key" />
        <Text variant="caption">{entry.label}</Text>
      </span>
    ))}
  </div>
);
