<script lang="ts">
  import Chip from "../../design-system/Chip.svelte";
  import type { ActivityAttendanceStatus } from "../core/index.ts";
  import type { EditableAttendance } from "./attendance-view.ts";

  type Props = {
    view: EditableAttendance;
    onChoose: (status: ActivityAttendanceStatus) => void;
    disabled?: boolean;
  };

  const ACTION_LABELS = {
    planned: "Return to planned",
    attended: "Mark attended",
    skipped: "Skip session",
  } satisfies Record<ActivityAttendanceStatus, string>;

  let { view, onChoose, disabled = false }: Props = $props();
</script>

<div class="attendance-actions">
  {#each view.actions as action (action.status)}
    <Chip
      variant={action.primary ? "primary" : "default"}
      onClick={() => onChoose(action.status)}
      {disabled}
    >
      {ACTION_LABELS[action.status]}
    </Chip>
  {/each}
</div>

<style>
  .attendance-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--size-4-2);
  }
</style>
