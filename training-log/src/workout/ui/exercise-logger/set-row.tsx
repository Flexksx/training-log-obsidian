import { Button } from "../../../design-system/Button.tsx";
import { ListRow } from "../../../design-system/ListRow.tsx";
import { Text } from "../../../design-system/Text.tsx";
import type { ExerciseSet } from "../../core/domain/workout.ts";
import { describeSet } from "../../set-description.ts";
import type { IconComponent } from "../exercise-logger-props.ts";
import type { SetRowActions } from "./exercise-panel.ts";

type SetRowProps = {
  readonly number: number;
  readonly set: ExerciseSet;
  readonly actions?: SetRowActions;
  readonly Icon: IconComponent;
};

export const SetRow = ({ number, set, actions, Icon }: SetRowProps) => (
  <ListRow variant="compact">
    <div className="exercise-card-set">
      <span className="exercise-card-number">
        <Text variant="faint">{number}</Text>
      </span>
      <span className="exercise-card-description">{describeSet(set)}</span>
      {actions ? (
        <>
          <Button
            variant="icon"
            ariaLabel={`Edit set ${number}`}
            onClick={actions.edit}
          >
            <Icon name="pencil" />
          </Button>
          <Button
            variant="icon"
            ariaLabel={`Remove set ${number}`}
            onClick={actions.remove}
          >
            <Icon name="trash-2" />
          </Button>
        </>
      ) : null}
    </div>
  </ListRow>
);
