import type { Series } from "./types.ts";

type Segment = { series: Series; weight: number };

const PERCENT = 100;

type StackedColumnProps = { fraction: number; segments: readonly Segment[] };

export const StackedColumn = ({ fraction, segments }: StackedColumnProps) => (
  <div className="ds-stacked-column">
    <div
      className="ds-stacked-column-stack"
      style={{ height: `${fraction * PERCENT}%` }}
    >
      {segments.map(segment => (
        <span
          key={segment.series}
          className={`ds-stacked-column-segment ds-stacked-column-${segment.series}`}
          style={{ flexGrow: segment.weight }}
        />
      ))}
    </div>
  </div>
);
