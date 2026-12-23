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
import {
  type Draft,
  withKind,
  withMinutes,
  withReps,
  withSeconds,
  withWeight,
} from "./draft.ts";
import type { ExercisePanel, SetRowActions } from "./exercise-panel.ts";
import { summarizeSets } from "./set-summary.ts";

const SET_KIND_OPTIONS = [
  {
    value: "weight",
    label: "Weight",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" />
      </svg>
    ),
  },
  {
    value: "bodyweight",
    label: "Body weight",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="5" r="2" />
        <path d="m8 21 1-6-2-3 2-3h6l2 3-2 3 1 6M9 15h6" />
      </svg>
    ),
  },
  {
    value: "timed",
    label: "Time",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 1.5M9 2h6M12 2v3" />
      </svg>
    ),
  },
] as const;

const REP_STEP = 1;
const KILOGRAM_STEP = 2.5;
const MINUTE_STEP = 1;
const SECOND_STEP = 5;

type SetFormProps = {
  draft: Readonly<Draft>;
  changeDraft: (next: Readonly<Draft>) => void;
  actions: ReactNode;
};

type SetFieldsProps = Pick<SetFormProps, "draft" | "changeDraft">;

const SetFields = ({ draft, changeDraft }: SetFieldsProps) => {
  switch (draft.kind) {
    case "weight":
      return (
        <>
          <Stepper
            label="Reps"
            step={REP_STEP}
            value={draft.repCount?.value ?? null}
            onChange={value => changeDraft(withReps(draft, value))}
          />
          <Stepper
            label="Weight (kg)"
            step={KILOGRAM_STEP}
            value={draft.weight?.amount ?? null}
            onChange={value => changeDraft(withWeight(draft, value))}
          />
        </>
      );
    case "bodyweight":
      return (
        <Stepper
          label="Reps"
          step={REP_STEP}
          value={draft.repCount?.value ?? null}
          onChange={value => changeDraft(withReps(draft, value))}
        />
      );
    case "timed":
      return (
        <>
          <Stepper
            label="Min"
            step={MINUTE_STEP}
            value={draft.minutes}
            onChange={value => changeDraft(withMinutes(draft, value))}
          />
          <Stepper
            label="Sec"
            step={SECOND_STEP}
            value={draft.seconds}
            onChange={value => changeDraft(withSeconds(draft, value))}
          />
        </>
      );
  }
};

const SetForm = ({ draft, changeDraft, actions }: SetFormProps) => (
  <>
    <SegmentedControl
      options={SET_KIND_OPTIONS}
      selected={draft.kind}
      onSelect={kind => changeDraft(withKind(draft, kind))}
    />
    <div
      className={
        draft.kind === "bodyweight"
          ? "exercise-card-entry exercise-card-single"
          : "exercise-card-entry"
      }
    >
      <SetFields draft={draft} changeDraft={changeDraft} />
      <div className="exercise-card-actions">{actions}</div>
    </div>
  </>
);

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
            <span className="exercise-card-description">{describeSet(props.set)}</span>
            <Button
              variant="icon"
              ariaLabel={`Edit set ${props.number}`}
              onClick={props.actions.edit}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
              </svg>
            </Button>
            <Button
              variant="icon"
              ariaLabel={`Remove set ${props.number}`}
              onClick={props.actions.remove}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="m19 6-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
              </svg>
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
