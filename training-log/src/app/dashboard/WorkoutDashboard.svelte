<script lang="ts">
  import { type App, debounce, Notice, Platform } from "obsidian";
  import Button from "../../design-system/Button.svelte";
  import Text from "../../design-system/Text.svelte";
  import Theme from "../../design-system/Theme.svelte";
  import { GYM } from "../../domains/activity/activities.ts";
  import type { IsoDate } from "../../domains/activity/iso-date.ts";
  import type { FieldType } from "../../domains/activity/schedule.ts";
  import type { SessionStatus } from "../../domains/activity/visit.ts";
  import { ensureActivityNote, setNoteStatus } from "../notes.ts";
  import type { TrainingLogSettings } from "../settings.svelte.ts";
  import ConsistencyHeatmap from "./ConsistencyHeatmap.svelte";
  import ExerciseProgressList from "./ExerciseProgressList.svelte";
  import { type Dashboard, loadDashboard } from "./load-dashboard.ts";
  import MuscleVolume from "./MuscleVolume.svelte";
  import PlanWeek from "./PlanWeek.svelte";
  import { type PlanRow, planRows } from "./plan-week.ts";
  import RecentSessions from "./RecentSessions.svelte";
  import SummaryTiles from "./SummaryTiles.svelte";
  import WeeklyEnergy from "./WeeklyEnergy.svelte";

  let { app, settings }: { app: App; settings: TrainingLogSettings } = $props();

  const RELOAD_DELAY_MILLISECONDS = 1000;
  const HEATMAP_WEEKS_DESKTOP = 26;
  const HEATMAP_WEEKS_MOBILE = 15;
  const NO_SOURCE_NOTE = "";
  const WORKOUT_NOTE_FIELDS: FieldType[] = ["duration", "kcal"];

  let dashboard = $state<Dashboard>();
  let loadError = $state<Error>();

  const reload = (activityFolder: string) =>
    loadDashboard(app, activityFolder).then(
      loaded => {
        dashboard = loaded;
        loadError = undefined;
      },
      (error: Error) => {
        loadError = error;
      },
    );

  $effect(() => {
    const activityFolder = settings.activityFolder;
    void reload(activityFolder);
    const reference = app.metadataCache.on(
      "changed",
      debounce(() => reload(activityFolder), RELOAD_DELAY_MILLISECONDS, true),
    );
    return () => app.metadataCache.offref(reference);
  });

  const openNote = (notePath: string) => void app.workspace.openLinkText(notePath, NO_SOURCE_NOTE, "tab");

  const refresh = () => void reload(settings.activityFolder);
  const notify = (error: Error) => new Notice(`Training Log: ${error.message}`);

  const startWorkout = (today: IsoDate) =>
    void ensureActivityNote(app, settings.activityFolder, today, GYM, WORKOUT_NOTE_FIELDS, "done").then(
      note => app.workspace.getLeaf("tab").openFile(note),
      notify,
    );

  const answerPlanned = (row: PlanRow, status: SessionStatus) =>
    void (row.notePath
      ? setNoteStatus(app, row.notePath, status)
      : ensureActivityNote(app, settings.activityFolder, row.date, row.activity, row.fields, status)
    ).then(refresh, notify);
</script>

<Theme>
  {#if loadError}
    <Text variant="error">Workout dashboard error: {loadError.message}</Text>
  {:else if dashboard}
    <div class="dashboard">
      {#if dashboard.todaysWorkout}
        {@const notePath = dashboard.todaysWorkout.notePath}
        <Button variant="primary" onclick={() => openNote(notePath)}>Open today's workout</Button>
      {:else}
        {@const today = dashboard.today}
        <Button variant="primary" onclick={() => startWorkout(today)}>Start today's workout</Button>
      {/if}
      {#if dashboard.planned.length}
        {@const plan = planRows(dashboard.planned, dashboard.visits, dashboard.skips, dashboard.today)}
        <PlanWeek rows={plan} onStatus={answerPlanned} onOpen={openNote} />
      {/if}
      <SummaryTiles days={dashboard.days} today={dashboard.today} visits={dashboard.visits} />
      <ConsistencyHeatmap
        days={dashboard.days}
        today={dashboard.today}
        weekCount={Platform.isMobile ? HEATMAP_WEEKS_MOBILE : HEATMAP_WEEKS_DESKTOP}
      />
      {#if dashboard.visits.length}
        <RecentSessions visits={dashboard.visits} workouts={dashboard.workouts} onOpen={openNote} />
      {/if}
      <WeeklyEnergy visits={dashboard.visits} today={dashboard.today} />
      {#if dashboard.progress.length}
        <MuscleVolume progress={dashboard.progress} today={dashboard.today} />
        <ExerciseProgressList progress={dashboard.progress} today={dashboard.today} onOpen={openNote} />
      {/if}
    </div>
  {/if}
</Theme>

<style>
  .dashboard {
    display: flex;
    flex-direction: column;
    gap: var(--ds-space-xl);
    margin: var(--ds-space-s) 0 var(--ds-space-2xl);
    container-type: inline-size;
  }
</style>
