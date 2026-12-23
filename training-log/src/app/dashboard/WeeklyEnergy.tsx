import type { CSSProperties } from "react";
import { Section } from "../../design-system/Section.tsx";
import { StackedColumn } from "../../design-system/StackedColumn.tsx";
import { Text } from "../../design-system/Text.tsx";
import { ACTIVITIES } from "../../domains/activity/activities.ts";
import { totalDuration, weeklyEnergy } from "../../domains/activity/energy.ts";
import type { Visit } from "../../domains/activity/visit.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import { formatCount, formatDayMonth } from "../format.ts";
import { SERIES_OF_ACTIVITY } from "../series.ts";
import { Legend } from "./Legend.tsx";
import {
  describeWeek,
  scaleOf,
  segmentsOf,
  summarizeWeek,
  WEEK_COUNT,
} from "./weekly-energy.ts";

const LEGEND_ENTRIES = ACTIVITIES.map(activity => ({
  variant: SERIES_OF_ACTIVITY[activity.key],
  label: activity.label,
}));

type WeeklyEnergyProps = { visits: readonly Visit[]; today: IsoDate };

export const WeeklyEnergy = ({ visits, today }: WeeklyEnergyProps) => {
  const weeks = weeklyEnergy(visits, today, WEEK_COUNT);
  const scale = scaleOf(weeks);

  if (!weeks.length) {
    return null;
  }

  return (
    <Section title="Time and calories" note="per week, from the watch">
      <div className="app-weekly-energy-summary">
        <span>
          <Text variant="strong">This week </Text>
          <Text variant="muted">{summarizeWeek(weeks.at(-1))}</Text>
        </span>
        <span>
          <Text variant="strong">Last week </Text>
          <Text variant="muted">{summarizeWeek(weeks.at(-2))}</Text>
        </span>
      </div>
      <div
        className="app-weekly-energy-columns"
        style={{ "--columns": WEEK_COUNT } as CSSProperties}
      >
        {weeks.map(week => {
          const total = totalDuration(week);
          return (
            <div
              key={week.weekStart.value}
              className="app-weekly-energy-column"
              role="img"
              title={describeWeek(week)}
              aria-label={describeWeek(week)}
            >
              <Text variant="readout">{total.seconds ? total.format() : "–"}</Text>
              <StackedColumn
                fraction={total.seconds / scale}
                segments={segmentsOf(week)}
              />
              <span className="app-weekly-energy-kilocalories">
                <Text variant="axis-muted">
                  {week.kilocalories.amount
                    ? formatCount(week.kilocalories.amount)
                    : ""}
                </Text>
              </span>
              <Text variant="axis">{formatDayMonth(week.weekStart)}</Text>
            </div>
          );
        })}
      </div>
      <div className="app-weekly-energy-foot">
        <Text variant="note">Bar is time. Number under it is kcal.</Text>
        <Legend entries={LEGEND_ENTRIES} />
      </div>
    </Section>
  );
};
