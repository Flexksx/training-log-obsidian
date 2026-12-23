import type { ReactNode } from "react";
import { Button } from "../../../design-system/Button.tsx";
import { Card } from "../../../design-system/Card.tsx";
import { CardBody } from "../../../design-system/CardBody.tsx";
import { CardHeader } from "../../../design-system/CardHeader.tsx";
import { ListRow } from "../../../design-system/ListRow.tsx";
import { SegmentedControl } from "../../../design-system/SegmentedControl.tsx";
import { Text } from "../../../design-system/Text.tsx";
import type { ExerciseLog, ExerciseSet } from "../../core/domain/workout.ts";
import { describeSet } from "../../set-description.ts";
import type { IconComponent } from "../exercise-logger-props.ts";
import { BodyweightDraftInput } from "./draft-input/bodyweight-draft-input.tsx";
import { withKind } from "./draft-input/draft.ts";
import { TimedDraftInput } from "./draft-input/timed-draft-input.tsx";
import type { Draft } from "./draft-input/types.ts";
import { WeightDraftInput } from "./draft-input/weight-draft-input.tsx";
import type { ExercisePanel, SetRowActions } from "./exercise-panel.ts";
import { summarizeSets } from "./set-summary.ts";

const SET_KIND_OPTIONS = [
  { value: "weight", label: "Weight", icon: "dumbbell" },
  { value: "bodyweight", label: "Body weight", icon: "person-standing" },
  { value: "timed", label: "Time", icon: "timer" },
] as const;

type SetFormProps = {
  draft: Readonly<Draft>;
  changeDraft: (next: Readonly<Draft>) => Readonly<Draft>;
  actions: ReactNode;
  Icon: IconComponent;
};

type SetFieldsProps = Pick<SetFormProps, "draft" | "changeDraft">;

const SetFields = ({ draft, changeDraft }: SetFieldsProps) => {
  switch (draft.kind) {
    case "weight":
      return <WeightDraftInput draft={draft} changeDraft={changeDraft} />;
    case "bodyweight":
      return <BodyweightDraftInput draft={draft} changeDraft={changeDraft} />;
    case "timed":
      return <TimedDraftInput draft={draft} changeDraft={changeDraft} />;
  }
};

const SetForm = ({ draft, changeDraft, actions, Icon }: SetFormProps) => (
  <>
    <SegmentedControl
      options={SET_KIND_OPTIONS.map(option => ({
        ...option,
        icon: <Icon name={option.icon} />,
      }))}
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

type SetRowProps = {
  readonly number: number;
  readonly set: ExerciseSet;
  readonly actions?: SetRowActions;
  readonly Icon: IconComponent;
};

const SetRow = ({ number, set, actions, Icon }: SetRowProps) => (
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

type SetListProps = {
  sets: readonly ExerciseSet[];
  panel: ExercisePanel;
  Icon: IconComponent;
};

const SetList = ({ sets, panel, Icon }: SetListProps) => {
  if (sets.length === 0 || panel.kind === "collapsed") {
    return null;
  }
  return (
    <div>
      {sets.map((set, index) => (
        <SetRow
          key={index}
          number={index + 1}
          set={set}
          Icon={Icon}
          actions={panel.kind === "appending" ? panel.rowActions(index) : undefined}
        />
      ))}
    </div>
  );
};

type SetFormActionsProps = {
  panel: Extract<ExercisePanel, { kind: "appending" | "editing-set" }>;
  setCount: number;
};

const SetFormActions = ({ panel, setCount }: SetFormActionsProps) => {
  switch (panel.kind) {
    case "appending":
      return (
        <Button variant="primary" onClick={panel.submit}>
          Log set {setCount + 1}
        </Button>
      );
    case "editing-set":
      return (
        <>
          <Button variant="link" onClick={panel.cancel}>
            Cancel
          </Button>
          <Button variant="primary" onClick={panel.submit}>
            Save set {panel.number}
          </Button>
        </>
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

type ExerciseCardProps = {
  exercise: ExerciseLog;
  panel: ExercisePanel;
  Icon: IconComponent;
};

export const ExerciseCard = ({ exercise, panel, Icon }: ExerciseCardProps) => {
  const header = (
    <>
      <Text variant="title">{exercise.key.name}</Text>
      <Text variant="meta">{summarizeSets(exercise.sets)}</Text>
    </>
  );

  if (panel.kind === "collapsed") {
    return (
      <Card variant="panel">
        <CardHeader onClick={panel.select}>{header}</CardHeader>
      </Card>
    );
  }

  return (
    <SelectedCard header={header}>
      <SetList sets={exercise.sets} panel={panel} Icon={Icon} />
      {panel.kind === "saving-set" ? (
        <Text variant="muted">Saving set {panel.number}…</Text>
      ) : (
        <SetForm
          draft={panel.draft}
          changeDraft={panel.changeDraft}
          actions={<SetFormActions panel={panel} setCount={exercise.sets.length} />}
          Icon={Icon}
        />
      )}
    </SelectedCard>
  );
};
