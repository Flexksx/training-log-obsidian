<script lang="ts">
  import type { Snippet } from "svelte";
  import Button from "../../design-system/Button.svelte";
  import Text from "../../design-system/Text.svelte";
  import Theme from "../../design-system/Theme.svelte";
  import ConsistencyHeatmap from "./ConsistencyHeatmap.svelte";
  import type { DashboardProps } from "./dashboard-props.ts";
  import type { DashboardState } from "./dashboard-state.ts";
  import PlanWeek from "./PlanWeek.svelte";
  import RecentSessions from "./RecentSessions.svelte";
  import SummaryTiles from "./SummaryTiles.svelte";
  import WeeklyTrainingTime from "./WeeklyTrainingTime.svelte";

  let {
    view,
    heatmapWeeks,
    onOpenNote,
    onStartWorkout,
    onChangeAttendance,
  }: DashboardProps = $props();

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

  const View = $derived(dashboardViews[$view.kind] as RenderDashboardView);
</script>

<Theme>
  {@render View($view)}
</Theme>

{#snippet loadingView()}{/snippet}

{#snippet failedView(failed: Extract<DashboardState, { kind: "failed" }>)}
  <Text variant="error">Workout dashboard error: {failed.error.message}</Text>
{/snippet}

{#snippet readyView(ready: Extract<DashboardState, { kind: "ready" }>)}
  {const dashboard = $derived(ready.dashboard)}
  <div class="dashboard-root">
    {#if dashboard.todayWorkout.kind === "existing"}
      {const notePath = $derived(dashboard.todayWorkout.notePath)}
      <Button variant="primary" onClick={() => onOpenNote(notePath)}>
        Open today's workout
      </Button>
    {:else if dashboard.todayWorkout.kind === "missing"}
      <Button variant="primary" onClick={() => onStartWorkout(dashboard.today)}>
        Start today's workout
      </Button>
    {/if}
    {#if dashboard.plan.length}
      <PlanWeek rows={dashboard.plan} {onChangeAttendance} onOpen={onOpenNote} />
    {/if}
    <SummaryTiles
      days={dashboard.days}
      today={dashboard.today}
      visits={dashboard.visits}
    />
    <ConsistencyHeatmap
      days={dashboard.days}
      today={dashboard.today}
      weekCount={heatmapWeeks}
    />
    {#if dashboard.visits.length}
      <RecentSessions
        visits={dashboard.visits}
        workouts={dashboard.workouts}
        onOpen={onOpenNote}
      />
    {/if}
    <WeeklyTrainingTime visits={dashboard.visits} today={dashboard.today} />
  </div>
{/snippet}
