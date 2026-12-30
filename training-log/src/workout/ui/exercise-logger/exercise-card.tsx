import type { ReactNode } from "react";
import { Button } from "../../../design-system/Button.tsx";
import { Card } from "../../../design-system/Card.tsx";
import { CardBody } from "../../../design-system/CardBody.tsx";
import { CardHeader } from "../../../design-system/CardHeader.tsx";
import { SegmentedControl } from "../../../design-system/SegmentedControl.tsx";
import { Text } from "../../../design-system/Text.tsx";
import type {
  ExerciseLog,
  ExerciseSet,
  ExerciseSetKind,
} from "../../core/domain/workout.ts";
import type { IconComponent } from "../exercise-logger-props.ts";
import { BodyweightDraftInput } from "./draft-input/bodyweight-draft-input.tsx";
import { TimedDraftInput } from "./draft-input/timed-draft-input.tsx";
import type { Draft } from "./draft-input/types.ts";
import { WeightDraftInput } from "./draft-input/weight-draft-input.tsx";
import type { ExercisePanel } from "./exercise-panel.ts";
import { SetRow, type SetRowActions } from "./set-row.tsx";
import { summarizeSets } from "./set-summary.ts";

const SET_KIND_OPTIONS = [
  { value: "weight", label: "Weight", icon: "dumbbell" },
  { value: "bodyweight", label: "Body weight", icon: "person-standing" },
  { value: "timed", label: "Time", icon: "timer" },
] as const;

type SetFormProps = {
  draft: Readonly<Draft>;
  changeDraft: (next: Readonly<Draft>) => Readonly<Draft>;
  selectKind: (kind: ExerciseSetKind) => void;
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

const SetForm = ({ draft, changeDraft, selectKind, actions, Icon }: SetFormProps) => (
  <>
    <SegmentedControl
      options={SET_KIND_OPTIONS.map(option => ({
        ...option,
        icon: <Icon name={option.icon} />,
      }))}
      selected={draft.kind}
      onSelect={selectKind}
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

type SetListProps = {
  sets: readonly ExerciseSet[];
  panel: ExercisePanel;
  rowActions: (index: number) => SetRowActions;
  Icon: IconComponent;
};

const SetList = ({ sets, panel, rowActions, Icon }: SetListProps) => {
  if (sets.length === 0 || panel.kind === "collapsed") {
    return null;
  }
  return (
    <div>
      {sets.map((set, index) =>
        panel.kind === "appending" ? (
          <SetRow
            key={index}
            kind="editable"
            number={index + 1}
            set={set}
            actions={rowActions(index)}
            Icon={Icon}
          />
        ) : (
          <SetRow
            key={index}
            kind="readonly"
            number={index + 1}
            set={set}
            Icon={Icon}
          />
        ),
      )}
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
  rowActions: (index: number) => SetRowActions;
  Icon: IconComponent;
};

export const ExerciseCard = ({
  exercise,
  panel,
  rowActions,
  Icon,
}: ExerciseCardProps) => {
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
      <SetList sets={exercise.sets} panel={panel} rowActions={rowActions} Icon={Icon} />
      {panel.kind === "saving-set" ? (
        <Text variant="muted">Saving set {panel.number}…</Text>
      ) : (
        <SetForm
          draft={panel.draft}
          changeDraft={panel.changeDraft}
          selectKind={panel.selectKind}
          actions={<SetFormActions panel={panel} setCount={exercise.sets.length} />}
          Icon={Icon}
        />
      )}
    </SelectedCard>
  );
};
