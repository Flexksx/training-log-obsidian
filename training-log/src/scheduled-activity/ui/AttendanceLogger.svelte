<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Readable } from "svelte/store";
  import type {
    Activity,
    ActivityAttendanceStatus,
    ActivityForAttendance,
  } from "../core/index.ts";
  import {
    ATTENDANCE_STATUS_LABELS,
    type AttendanceLoggerView,
  } from "./attendance-view.ts";
  import AttendanceActions from "./AttendanceActions.svelte";

  type Props = {
    view: Readable<AttendanceLoggerView>;
    onSave: (activity: Activity, status: ActivityAttendanceStatus) => Promise<void>;
  };

  const DAY_LABELS = {
    past: "Past",
    today: "Today",
    future: "Upcoming",
  } satisfies Record<ActivityForAttendance["day"], string>;
  let { view, onSave }: Props = $props();
  let saving = $state(false);
  let error = $state<string>();

  const save = async (activity: Activity, status: ActivityAttendanceStatus) => {
    saving = true;
    error = undefined;
    try {
      await onSave(activity, status);
    } catch (failure) {
      error = failure instanceof Error ? failure.message : String(failure);
    } finally {
      saving = false;
    }
  };

  type ViewOfKind<Kind extends AttendanceLoggerView["kind"]> = Extract<
    AttendanceLoggerView,
    { kind: Kind }
  >;
  type RenderAttendanceView = Snippet<[AttendanceLoggerView]>;

  const attendanceViewSnippets: {
    [Kind in AttendanceLoggerView["kind"]]: Snippet<[ViewOfKind<Kind>]>;
  } = {
    editable: editableView,
    "read-only": readOnlyView,
    unavailable: unavailableView,
  };
  const renderView = $derived(
    attendanceViewSnippets[$view.kind] as RenderAttendanceView,
  );
</script>

{@render renderView($view)}

{#snippet sessionPanel(session: ActivityForAttendance, controls: Snippet)}
  {const activity = $derived(session.activity)}
  <section class="attendance-panel" aria-label="Attendance">
    <div class="attendance-heading">
      <strong>{activity.name}</strong>
      <span>
        {DAY_LABELS[session.day]} ·
        <time datetime={activity.date.value}>{activity.date.value}</time>
      </span>
    </div>
    <div class="attendance-status" role="status">
      {saving ? "Saving…" : ATTENDANCE_STATUS_LABELS[activity.status]}
    </div>
    {@render controls()}
    {#if error}
      <div class="attendance-error" role="alert">
        Could not save attendance: {error}
      </div>
    {/if}
  </section>
{/snippet}

{#snippet editableView(view: ViewOfKind<"editable">)}
  {#snippet actions()}
    <AttendanceActions
      {view}
      onChoose={status => void save(view.session.activity, status)}
      disabled={saving}
    />
  {/snippet}
  {@render sessionPanel(view.session, actions)}
{/snippet}

{#snippet readOnlyView(view: ViewOfKind<"read-only">)}
  {#snippet hint()}
    <div class="attendance-hint">{view.hint}</div>
  {/snippet}
  {@render sessionPanel(view.session, hint)}
{/snippet}

{#snippet unavailableView(view: ViewOfKind<"unavailable">)}
  <div class="attendance-panel" role="status">{view.message}</div>
{/snippet}

<style>
  .attendance-panel {
    display: grid;
    gap: var(--size-4-2);
    margin-block: var(--size-4-3);
    padding: var(--size-4-3);
    background: var(--background-secondary);
    border: var(--border-width) solid var(--background-modifier-border);
    border-radius: var(--radius-m);
    font-size: var(--font-ui-small);
  }
  .attendance-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--size-4-2);
  }
  .attendance-heading span,
  .attendance-hint {
    color: var(--text-muted);
  }
  .attendance-status {
    font-weight: var(--font-semibold);
  }
  .attendance-error {
    color: var(--text-error);
  }
</style>
