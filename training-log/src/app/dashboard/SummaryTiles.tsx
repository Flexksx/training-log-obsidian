import { Pips } from "../../design-system/Pips.tsx";
import { StatTile } from "../../design-system/StatTile.tsx";
import type { ActivityDays } from "../../domains/activity/consistency.ts";
import type { Visit } from "../../domains/activity/visit.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import { summarizeTiles } from "./summary-tiles.ts";

type SummaryTilesProps = {
  days: ActivityDays;
  today: IsoDate;
  visits: readonly Visit[];
};

export const SummaryTiles = ({ days, today, visits }: SummaryTilesProps) => {
  const tiles = summarizeTiles(days, today, visits);

  return (
    <div className="app-summary-tiles">
      <StatTile {...tiles.week}>
        <Pips filled={tiles.pips} />
      </StatTile>
      <StatTile {...tiles.streak} />
      <StatTile {...tiles.lookback} />
      <StatTile {...tiles.lastSession} />
    </div>
  );
};
