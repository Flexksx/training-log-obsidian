<script module lang="ts">
  export type SetRowActions = {
    readonly edit: () => void;
    readonly remove: () => void;
  };
</script>

<script lang="ts">
  import Button from "../../../design-system/Button.svelte";
  import ListRow from "../../../design-system/ListRow.svelte";
  import Text from "../../../design-system/Text.svelte";
  import type { ExerciseSet } from "../../core/domain/workout.ts";
  import { describeSet } from "../../set-description.ts";
  import { assertNever } from "../assert-never.ts";
  import type { IconComponent } from "../exercise-logger-props.ts";

  type SetRowBaseProps = {
    readonly number: number;
    readonly set: ExerciseSet;
    readonly Icon: IconComponent;
  };

  type SetRowProps =
    | (SetRowBaseProps & {
        readonly kind: "editable";
        readonly actions: SetRowActions;
      })
    | (SetRowBaseProps & { readonly kind: "readonly" });

  let props: SetRowProps = $props();
  const Icon = $derived(props.Icon);
</script>

<ListRow variant="compact">
  <div class="exercise-card-set">
    <span class="exercise-card-number">
      <Text variant="faint">{props.number}</Text>
    </span>
    <span class="exercise-card-description">{describeSet(props.set)}</span>
    {#if props.kind === "editable"}
      <Button
        variant="icon"
        ariaLabel={`Edit set ${props.number}`}
        onClick={props.actions.edit}
      >
        <Icon name="pencil" />
      </Button>
      <Button
        variant="icon"
        ariaLabel={`Remove set ${props.number}`}
        onClick={props.actions.remove}
      >
        <Icon name="trash-2" />
      </Button>
    {:else if props.kind !== "readonly"}
      {assertNever(props)}
    {/if}
  </div>
</ListRow>
