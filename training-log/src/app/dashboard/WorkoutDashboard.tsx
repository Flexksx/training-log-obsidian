import { type App, debounce, Notice, Platform } from "obsidian";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { Button } from "../../design-system/Button.tsx";
import { Text } from "../../design-system/Text.tsx";
import { Theme } from "../../design-system/Theme.tsx";
import { GYM } from "../../domains/activity/activities.ts";
import type { FieldType } from "../../domains/activity/schedule.ts";
import type { SessionStatus } from "../../domains/activity/visit.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import { ensureActivityNote, setNoteStatus } from "../notes.ts";
import type { TrainingLogSettings } from "../settings.ts";
import { ConsistencyHeatmap } from "./ConsistencyHeatmap.tsx";
import type { DashboardState } from "./dashboard-state.ts";
import { type Dashboard, loadDashboard, type TodayWorkout } from "./load-dashboard.ts";
import { PlanWeek } from "./PlanWeek.tsx";
import { type PlanRow, planRows } from "./plan-week.ts";
import { RecentSessions } from "./RecentSessions.tsx";
import { SummaryTiles } from "./SummaryTiles.tsx";
import { WeeklyEnergy } from "./WeeklyEnergy.tsx";

const RELOAD_DELAY_MILLISECONDS = 1000;
const HEATMAP_WEEKS_DESKTOP = 26;
const HEATMAP_WEEKS_MOBILE = 15;
const NO_SOURCE_NOTE = "";
const WORKOUT_NOTE_FIELDS: FieldType[] = ["duration", "kcal"];

type TodayWorkoutButtonProps = {
  todayWorkout: TodayWorkout;
  today: IsoDate;
  openNote: (notePath: string) => void;
  startWorkout: (today: IsoDate) => void;
};

const TodayWorkoutButton = ({
  todayWorkout,
  today,
  openNote,
  startWorkout,
}: TodayWorkoutButtonProps) => {
  switch (todayWorkout.kind) {
    case "existing":
      return (
        <Button variant="primary" onClick={() => openNote(todayWorkout.notePath)}>
          Open today's workout
        </Button>
      );
    case "missing":
      return (
        <Button variant="primary" onClick={() => startWorkout(today)}>
          Start today's workout
        </Button>
      );
  }
};

type DashboardContentProps = {
  dashboard: Dashboard;
  openNote: (notePath: string) => void;
  startWorkout: (today: IsoDate) => void;
  answerPlanned: (row: PlanRow, status: SessionStatus) => void;
};

const DashboardContent = ({
  dashboard,
  openNote,
  startWorkout,
  answerPlanned,
}: DashboardContentProps) => {
  const plan = planRows(
    dashboard.planned,
    dashboard.visits,
    dashboard.skips,
    dashboard.today,
  );

  return (
    <div className="app-dashboard">
      <TodayWorkoutButton
        todayWorkout={dashboard.todayWorkout}
        today={dashboard.today}
        openNote={openNote}
        startWorkout={startWorkout}
      />
      {plan.length ? (
        <PlanWeek rows={plan} onStatus={answerPlanned} onOpen={openNote} />
      ) : null}
      <SummaryTiles
        days={dashboard.days}
        today={dashboard.today}
        visits={dashboard.visits}
      />
      <ConsistencyHeatmap
        days={dashboard.days}
        today={dashboard.today}
        weekCount={Platform.isMobile ? HEATMAP_WEEKS_MOBILE : HEATMAP_WEEKS_DESKTOP}
      />
      {dashboard.visits.length ? (
        <RecentSessions
          visits={dashboard.visits}
          workouts={dashboard.workouts}
          onOpen={openNote}
        />
      ) : null}
      <WeeklyEnergy visits={dashboard.visits} today={dashboard.today} />
    </div>
  );
};

type WorkoutDashboardProps = { app: App; settings: TrainingLogSettings };

export const WorkoutDashboard = ({ app, settings }: WorkoutDashboardProps) => {
  const [state, setState] = useState<DashboardState>({ kind: "loading" });
  const activityFolder = useSyncExternalStore(settings.subscribe, settings.getSnapshot);

  const reload = useCallback(
    (folder: string) =>
      loadDashboard(app, folder).then(
        dashboard => setState({ kind: "ready", dashboard }),
        (error: Error) => setState({ kind: "failed", error }),
      ),
    [app],
  );

  useEffect(() => {
    void reload(activityFolder);
    const reference = app.metadataCache.on(
      "changed",
      debounce(() => reload(activityFolder), RELOAD_DELAY_MILLISECONDS, true),
    );
    return () => app.metadataCache.offref(reference);
  }, [activityFolder, app, reload]);

  const openNote = (notePath: string) =>
    void app.workspace.openLinkText(notePath, NO_SOURCE_NOTE, "tab");

  const refresh = () => void reload(activityFolder);
  const notify = (error: Error) => new Notice(`Training Log: ${error.message}`);

  const startWorkout = (today: IsoDate) =>
    void ensureActivityNote(
      app,
      activityFolder,
      today,
      GYM,
      WORKOUT_NOTE_FIELDS,
      "done",
    ).then(note => app.workspace.getLeaf("tab").openFile(note), notify);

  const answerPlanned = (row: PlanRow, status: SessionStatus) => {
    switch (row.state) {
      case "done":
      case "skipped":
        void setNoteStatus(app, row.notePath, status).then(refresh, notify);
        return;
      case "due":
      case "upcoming":
        void ensureActivityNote(
          app,
          activityFolder,
          row.date,
          row.activity,
          row.fields,
          status,
        ).then(refresh, notify);
        return;
    }
  };

  switch (state.kind) {
    case "loading":
      return <Theme>{null}</Theme>;
    case "failed":
      return (
        <Theme>
          <Text variant="error">Workout dashboard error: {state.error.message}</Text>
        </Theme>
      );
    case "ready":
      return (
        <Theme>
          <DashboardContent
            dashboard={state.dashboard}
            openNote={openNote}
            startWorkout={startWorkout}
            answerPlanned={answerPlanned}
          />
        </Theme>
      );
  }
};
