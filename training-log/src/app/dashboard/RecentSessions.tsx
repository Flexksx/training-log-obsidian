import { Dot } from "../../design-system/Dot.tsx";
import { ListRow } from "../../design-system/ListRow.tsx";
import { Section } from "../../design-system/Section.tsx";
import { Text } from "../../design-system/Text.tsx";
import type { Visit } from "../../domains/activity/visit.ts";
import type { WorkoutNote } from "../../workout/obsidian/index.ts";
import { formatShortDate } from "../format.ts";
import { SERIES_OF_ACTIVITY } from "../series.ts";
import { interceptLink } from "./open-note.ts";
import { recentSessionRows } from "./recent-sessions.ts";

type RecentSessionsProps = {
  visits: readonly Visit[];
  workouts: readonly WorkoutNote[];
  onOpen: (notePath: string) => void;
};

export const RecentSessions = ({ visits, workouts, onOpen }: RecentSessionsProps) => {
  const rows = recentSessionRows(visits, workouts);

  return (
    <Section title="Recent sessions" note={`${visits.length} logged`}>
      <div>
        {rows.map(({ visit, title, numbers }) => (
          <ListRow
            key={visit.notePath}
            variant="roomy"
            href={visit.notePath}
            onClick={event => interceptLink(event, () => onOpen(visit.notePath))}
          >
            <div className="app-recent-sessions-session">
              <span className="app-recent-sessions-date">
                <Text variant="emphasis">
                  <Dot series={SERIES_OF_ACTIVITY[visit.activity.key]} />
                  {formatShortDate(visit.date)}
                </Text>
              </span>
              <Text variant="truncate">{title}</Text>
              <Text variant="caption">{numbers.join(" · ") || "No details"}</Text>
            </div>
          </ListRow>
        ))}
      </div>
    </Section>
  );
};
