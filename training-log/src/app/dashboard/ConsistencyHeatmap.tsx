import { type CSSProperties, useState } from "react";
import { HeatCell } from "../../design-system/HeatCell.tsx";
import { Section } from "../../design-system/Section.tsx";
import { Text } from "../../design-system/Text.tsx";
import { ACTIVITIES } from "../../domains/activity/activities.ts";
import type { ActivityDays } from "../../domains/activity/consistency.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import { SERIES_OF_ACTIVITY } from "../series.ts";
import {
  cellVariant,
  DAY_LABELS,
  describeDay,
  heatmapDates,
  monthLabels,
} from "./heatmap.ts";
import { Legend } from "./Legend.tsx";

const LEGEND_ENTRIES = [
  ...ACTIVITIES.map(activity => ({
    variant: SERIES_OF_ACTIVITY[activity.key],
    label: activity.label,
  })),
  { variant: "mixed" as const, label: "Both" },
];

type ConsistencyHeatmapProps = {
  days: ActivityDays;
  today: IsoDate;
  weekCount: number;
};

export const ConsistencyHeatmap = ({
  days,
  today,
  weekCount,
}: ConsistencyHeatmapProps) => {
  const [selectedDate, setSelectedDate] = useState<IsoDate>();
  const labels = monthLabels(today, weekCount);
  const dates = heatmapDates(today, weekCount);
  const detail = describeDay(days, selectedDate ?? today);

  return (
    <Section title="Consistency" note={`last ${weekCount} weeks`}>
      <div className="app-heatmap" style={{ "--weeks": weekCount } as CSSProperties}>
        <span></span>
        <div className="app-heatmap-months">
          {labels.map((label, week) => (
            <Text key={week} variant="axis">
              {label}
            </Text>
          ))}
        </div>
        <div className="app-heatmap-days">
          {DAY_LABELS.map((label, row) => (
            <Text key={row} variant="axis">
              {label}
            </Text>
          ))}
        </div>
        <div className="app-heatmap-cells">
          {dates.map(date => (
            <HeatCell
              key={date.value}
              variant={cellVariant(days.get(date.value))}
              marked={date.equals(today)}
              label={describeDay(days, date)}
              onSelect={() => setSelectedDate(date)}
            />
          ))}
        </div>
      </div>
      <div className="app-heatmap-foot">
        <div className="app-heatmap-detail" aria-live="polite">
          <Text variant="body">{detail}</Text>
        </div>
        <Legend entries={LEGEND_ENTRIES} />
      </div>
    </Section>
  );
};
