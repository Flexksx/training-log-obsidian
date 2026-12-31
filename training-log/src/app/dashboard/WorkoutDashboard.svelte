<script lang="ts">
  import { type App, debounce, Notice, Platform } from "obsidian";
  import type { Snippet } from "svelte";
  import { type Dashboard, loadDashboard } from "../../dashboard/core/index.ts";
  import { createDashboardSource } from "../../dashboard/obsidian/index.ts";
  import Button from "../../design-system/Button.svelte";
  import Text from "../../design-system/Text.svelte";
  import Theme from "../../design-system/Theme.svelte";
  import { IsoDate } from "../../domains/shared/iso-date.ts";
  import {
    type Activity,
    activityForAttendance,
    type ActivityAttendanceStatus,
    logAttendance,
    returnToPlanned,
  } from "../../scheduled-activity/core/index.ts";
  import { saveActivityStatusIn } from "../../scheduled-activity/obsidian/index.ts";
  import { ensureWorkoutNote } from "../../workout/obsidian/index.ts";
  import type { TrainingLogSettings } from "../settings.ts";
  import ConsistencyHeatmap from "./ConsistencyHeatmap.svelte";
  import type { DashboardState } from "./dashboard-state.ts";
  import PlanWeek from "./PlanWeek.svelte";
  import RecentSessions from "./RecentSessions.svelte";
  import SummaryTiles from "./SummaryTiles.svelte";
  import WeeklyTrainingTime from "./WeeklyTrainingTime.svelte";

  const RELOAD_DELAY_MILLISECONDS = 1000;
  const HEATMAP_WEEKS_DESKTOP = 26;
  const HEATMAP_WEEKS_MOBILE = 15;
  const NO_SOURCE_NOTE = "";

  let { app, settings }: { app: App; settings: TrainingLogSettings } = $props();
  let view = $state.raw<DashboardState>({ kind: "loading" });
  let reload: (() => void) | undefined;

  $effect(() => {
    const source = app;
    const preferences = settings;
    let pending: Promise<Dashboard> | undefined;

    const refreshDashboard = () => {
      const request = loadDashboard(
        createDashboardSource(source, preferences.getSnapshot()),
        IsoDate.today(),
      );
      pending = request;
      const complete = (result: DashboardState) => {
        if (pending === request) {
          view = result;
        }
      };
      void request.then(
        dashboard => complete({ kind: "ready", dashboard }),
        (error: Error) => complete({ kind: "failed", error }),
      );
    };

    const onMetadataChange = debounce(
      refreshDashboard,
      RELOAD_DELAY_MILLISECONDS,
      true,
    );
    const reference = source.metadataCache.on("changed", onMetadataChange);
    const unsubscribe = preferences.subscribe(() => {
      onMetadataChange.cancel();
      refreshDashboard();
    });
    reload = refreshDashboard;
    refreshDashboard();

    return () => {
      reload = undefined;
      pending = undefined;
      unsubscribe();
      source.metadataCache.offref(reference);
      onMetadataChange.cancel();
    };
  });

  const openNote = (notePath: string) =>
    void app.workspace.openLinkText(notePath, NO_SOURCE_NOTE, "tab");

  const refresh = () => reload?.();
  const notify = (error: Error) => new Notice(`Training Log: ${error.message}`);

  const startWorkout = (today: IsoDate) => {
    const source = app;
    void ensureWorkoutNote(source, settings.getSnapshot(), today).then(
      note => source.workspace.getLeaf("tab").openFile(note),
      notify,
    );
  };

  const changeSessionAttendance = (
    activity: Activity,
    status: ActivityAttendanceStatus,
  ) => {
    const session = activityForAttendance(activity, IsoDate.today());
    const save = saveActivityStatusIn(app, settings.getSnapshot());
    if (status === "planned") {
      if (session.day !== "today") {
        new Notice("Training Log: Only today's sessions can return to planned.");
        refresh();
        return;
      }
      void returnToPlanned(session, save).then(refresh, notify);
      return;
    }
    if (session.day === "future") {
      new Notice("Training Log: This session is not due yet.");
      refresh();
      return;
    }
    void logAttendance(session, status, save).then(refresh, notify);
  };

  type DashboardViewSnippet<Kind extends DashboardState["kind"]> = Snippet<
    [Extract<DashboardState, { kind: Kind }>]
  >;
  type RenderDashboardView = Snippet<[DashboardState]>;

  const dashboardViews: {
    [Kind in DashboardState["kind"]]: DashboardViewSnippet<Kind>;
  } = {
    loading: loadingView,
    failed: failedView,
    ready: readyView,
  };

  const View = $derived(dashboardViews[view.kind] as RenderDashboardView);
</script>

<Theme>
  {@render View(view)}
</Theme>

{#snippet loadingView()}{/snippet}

{#snippet failedView(failed: Extract<DashboardState, { kind: "failed" }>)}
  <Text variant="error">Workout dashboard error: {failed.error.message}</Text>
{/snippet}

{#snippet readyView(ready: Extract<DashboardState, { kind: "ready" }>)}
  {const dashboard = $derived(ready.dashboard)}
  <div class="app-dashboard">
    {#if dashboard.todayWorkout.kind === "existing"}
      {const notePath = $derived(dashboard.todayWorkout.notePath)}
      <Button variant="primary" onClick={() => openNote(notePath)}>
        Open today's workout
      </Button>
    {:else if dashboard.todayWorkout.kind === "missing"}
      <Button variant="primary" onClick={() => startWorkout(dashboard.today)}>
        Start today's workout
      </Button>
    {/if}
    {#if dashboard.plan.length}
      <PlanWeek
        rows={dashboard.plan}
        onChangeAttendance={changeSessionAttendance}
        onOpen={openNote}
      />
    {/if}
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
    {#if dashboard.visits.length}
      <RecentSessions
        visits={dashboard.visits}
        workouts={dashboard.workouts}
        onOpen={openNote}
      />
    {/if}
    <WeeklyTrainingTime visits={dashboard.visits} today={dashboard.today} />
  </div>
{/snippet}
