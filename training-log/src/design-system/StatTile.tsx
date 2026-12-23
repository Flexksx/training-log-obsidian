import type { ReactNode } from "react";
import { Card } from "./Card.tsx";
import { Text } from "./Text.tsx";

type StatTileProps = {
  label: string;
  value: string;
  unit?: string;
  detail: string;
  children?: ReactNode;
};

export const StatTile = ({ label, value, unit, detail, children }: StatTileProps) => (
  <Card variant="tile">
    <Text variant="caption">{label}</Text>
    <div className="ds-stat-tile-value">
      <span>
        {value}
        {unit ? <small className="ds-stat-tile-unit">{unit}</small> : null}
      </span>
    </div>
    {children}
    <Text variant="caption">{detail}</Text>
  </Card>
);
