import type { ReactNode } from "react";
import { Button } from "../../../design-system/Button.tsx";
import { Card } from "../../../design-system/Card.tsx";
import { CardBody } from "../../../design-system/CardBody.tsx";
import { CardHeader } from "../../../design-system/CardHeader.tsx";
import { ListRow } from "../../../design-system/ListRow.tsx";
import { SegmentedControl } from "../../../design-system/SegmentedControl.tsx";
import { Stepper } from "../../../design-system/Stepper.tsx";
import { Text } from "../../../design-system/Text.tsx";
import type { ExerciseLog, ExerciseSet } from "../../core/domain/workout.ts";
import { describeSet } from "../../set-description.ts";
import { type Draft, KIND_FIELDS, KIND_OPTIONS, withField } from "./draft.ts";
import type { ExercisePanel, SetRowActions } from "./exercise-panel.ts";
import { summarizeSets } from "./set-summary.ts";

type SetFormProps = {
  draft: Readonly<Draft>;
  changeDraft: (next: Readonly<Draft>) => void;
  actions: ReactNode;
};

const SetForm = ({ draft, changeDraft, actions }: SetFormProps) => {
  const fields = KIND_FIELDS[draft.kind];
  return (
    <>
      <SegmentedControl
        options={KIND_OPTIONS}
        selected={draft.kind}
        onSelect={kind => changeDraft({ ...draft, kind })}
      />
      <div
        className={
          fields.length === 1
            ? "exercise-card-entry exercise-card-single"
            : "exercise-card-entry"
        }
      >
        {fields.map(({ label, field, step }) => (
          <Stepper
            key={field}
            label={label}
            step={step}
            value={draft[field]}
            onChange={value => changeDraft(withField(draft, field, value))}
          />
        ))}
        <div className="exercise-card-actions">{actions}</div>
      </div>
    </>
  );
};

type SetRowProps =
  | {
      readonly kind: "editable";
      readonly number: number;
      readonly set: ExerciseSet;
      readonly actions: SetRowActions;
    }
  | {
      readonly kind: "readonly";
      readonly number: number;
      readonly set: ExerciseSet;
    };

const SetNumber = ({ number }: { number: number }) => (
  <span className="exercise-card-number">
    <Text variant="faint">{number}</Text>
  </span>
);

const SetRow = (props: SetRowProps) => {
  switch (props.kind) {
    case "editable":
      return (
        <ListRow variant="compact">
          <div className="exercise-card-set">
            <SetNumber number={props.number} />
            <span className="exercise-card-description">
              <Button
                variant="link"
                ariaLabel={`Edit set ${props.number}: ${describeSet(props.set)}`}
                onClick={props.actions.edit}
              >
                {describeSet(props.set)}
              </Button>
            </span>
            <Button
              variant="icon"
              ariaLabel={`Remove set ${props.number}`}
              onClick={props.actions.remove}
            >
              ×
            </Button>
          </div>
        </ListRow>
      );
    case "readonly":
      return (
        <ListRow variant="compact">
          <div className="exercise-card-set">
            <SetNumber number={props.number} />
            <span className="exercise-card-description">{describeSet(props.set)}</span>
          </div>
        </ListRow>
      );
  }
};

type SetListProps = { sets: readonly ExerciseSet[]; panel: ExercisePanel };

const SetList = ({ sets, panel }: SetListProps) => {
  if (sets.length === 0) {
    return null;
  }
  switch (panel.kind) {
    case "collapsed":
      return null;
    case "appending":
      return (
        <div>
          {sets.map((set, index) => (
            <SetRow
              key={index}
              kind="editable"
              number={index + 1}
              set={set}
              actions={panel.rowActions(index)}
            />
          ))}
        </div>
      );
    case "editing-set":
    case "saving-set":
      return (
        <div>
          {sets.map((set, index) => (
            <SetRow key={index} kind="readonly" number={index + 1} set={set} />
          ))}
        </div>
      );
  }
};

type SelectedCardProps = { header: ReactNode; children: ReactNode };

const SelectedCard = ({ header, children }: SelectedCardProps) => (
  <Card variant="selected">
    <CardHeader>{header}</CardHeader>
    <CardBody>{children}</CardBody>
  </Card>
);

type ExerciseCardProps = { exercise: ExerciseLog; panel: ExercisePanel };

export const ExerciseCard = ({ exercise, panel }: ExerciseCardProps) => {
  const header = (
    <>
      <Text variant="title">{exercise.key.name}</Text>
      <Text variant="meta">{summarizeSets(exercise.sets)}</Text>
    </>
  );

  switch (panel.kind) {
    case "collapsed":
      return (
        <Card variant="panel">
          <CardHeader onClick={panel.select}>{header}</CardHeader>
        </Card>
      );
    case "appending":
      return (
        <SelectedCard header={header}>
          <SetList sets={exercise.sets} panel={panel} />
          <SetForm
            draft={panel.draft}
            changeDraft={panel.changeDraft}
            actions={
              <Button variant="primary" onClick={panel.submit}>
                Log set {exercise.sets.length + 1}
              </Button>
            }
          />
        </SelectedCard>
      );
    case "editing-set":
      return (
        <SelectedCard header={header}>
          <SetList sets={exercise.sets} panel={panel} />
          <SetForm
            draft={panel.draft}
            changeDraft={panel.changeDraft}
            actions={
              <>
                <Button variant="link" onClick={panel.cancel}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={panel.submit}>
                  Save set {panel.number}
                </Button>
              </>
            }
          />
        </SelectedCard>
      );
    case "saving-set":
      return (
        <SelectedCard header={header}>
          <SetList sets={exercise.sets} panel={panel} />
          <Text variant="muted">Saving set {panel.number}…</Text>
        </SelectedCard>
      );
  }
};
