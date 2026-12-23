import { Button } from "../../../design-system/Button.tsx";
import { ListRow } from "../../../design-system/ListRow.tsx";
import { Text } from "../../../design-system/Text.tsx";
import type { ExerciseSet } from "../../core/domain/workout.ts";
import { describeSet } from "../../set-description.ts";
import type { IconComponent } from "../exercise-logger-props.ts";

export type SetRowActions = {
  readonly edit: () => void;
  readonly remove: () => void;
};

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

export const SetRow = (props: SetRowProps) => {
  const { Icon } = props;
  return (
    <ListRow variant="compact">
      <div className="exercise-card-set">
        <span className="exercise-card-number">
          <Text variant="faint">{props.number}</Text>
        </span>
        <span className="exercise-card-description">{describeSet(props.set)}</span>
        {props.kind === "editable" ? (
          <>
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
          </>
        ) : null}
      </div>
    </ListRow>
  );
};
