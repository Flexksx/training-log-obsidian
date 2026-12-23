import { Chip } from "../../design-system/Chip.tsx";
import { Link } from "../../design-system/Link.tsx";
import { ListRow } from "../../design-system/ListRow.tsx";
import { Section } from "../../design-system/Section.tsx";
import { Text } from "../../design-system/Text.tsx";
import type { SessionStatus } from "../../domains/activity/visit.ts";
import { formatShortDate } from "../format.ts";
import { interceptLink } from "./open-note.ts";
import type { PlanRow } from "./plan-week.ts";

type PlanWeekProps = {
  rows: readonly PlanRow[];
  onStatus: (row: PlanRow, status: SessionStatus) => void;
  onOpen: (notePath: string) => void;
};

type PlanRowProps = {
  row: PlanRow;
  onStatus: (row: PlanRow, status: SessionStatus) => void;
  onOpen: (notePath: string) => void;
};

const PlanActivity = ({ row, onOpen }: Pick<PlanRowProps, "row" | "onOpen">) => {
  switch (row.state) {
    case "done":
    case "skipped":
      return (
        <Link
          href={row.notePath}
          onClick={event => interceptLink(event, () => onOpen(row.notePath))}
        >
          <Text variant="body">{row.activity.label}</Text>
        </Link>
      );
    case "due":
    case "upcoming":
      return <Text variant="body">{row.activity.label}</Text>;
  }
};

const PlanRecorded = ({ row }: { row: PlanRow }) => {
  switch (row.state) {
    case "done":
      return row.recorded ? <Text variant="caption">{row.recorded}</Text> : null;
    case "skipped":
    case "due":
    case "upcoming":
      return null;
  }
};

const PlanActions = ({ row, onStatus }: Pick<PlanRowProps, "row" | "onStatus">) => {
  switch (row.state) {
    case "done":
      return (
        <>
          <Chip variant="primary" onClick={() => onStatus(row, "done")}>
            Done
          </Chip>
          <Chip variant="default" onClick={() => onStatus(row, "skipped")}>
            Skip
          </Chip>
        </>
      );
    case "skipped":
      return (
        <>
          <Chip variant="default" onClick={() => onStatus(row, "done")}>
            Done
          </Chip>
          <Chip variant="primary" onClick={() => onStatus(row, "skipped")}>
            Skip
          </Chip>
        </>
      );
    case "due":
      return (
        <>
          <Chip variant="default" onClick={() => onStatus(row, "done")}>
            Done
          </Chip>
          <Chip variant="default" onClick={() => onStatus(row, "skipped")}>
            Skip
          </Chip>
        </>
      );
    case "upcoming":
      return null;
  }
};

export const PlanWeek = ({ rows, onStatus, onOpen }: PlanWeekProps) => {
  const done = rows.filter(row => row.state === "done").length;

  return (
    <Section title="This week's plan" note={`${done} of ${rows.length} done`}>
      <div>
        {rows.map(row => (
          <ListRow key={`${row.date.value}:${row.activity.key}`} variant="compact">
            <div className="app-plan-week-row">
              <span className="app-plan-week-when">
                <Text variant="emphasis">{formatShortDate(row.date)}</Text>
              </span>
              <span className="app-plan-week-what">
                <PlanActivity row={row} onOpen={onOpen} />
                <PlanRecorded row={row} />
              </span>
              <span className="app-plan-week-actions">
                <PlanActions row={row} onStatus={onStatus} />
              </span>
            </div>
          </ListRow>
        ))}
      </div>
    </Section>
  );
};
