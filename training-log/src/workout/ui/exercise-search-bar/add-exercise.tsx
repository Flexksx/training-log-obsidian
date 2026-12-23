import type { ReactNode } from "react";
import { Button } from "../../../design-system/Button.tsx";
import { Card } from "../../../design-system/Card.tsx";
import { CardHeader } from "../../../design-system/CardHeader.tsx";
import { Text } from "../../../design-system/Text.tsx";
import type { RankExerciseMatches } from "../../core/application/ports.ts";
import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
import type { ExerciseKey } from "../../core/domain/exercise-key.ts";
import { ExerciseSearchBody } from "./exercise-search-body.tsx";
import type { ExerciseSearchView, OpenExerciseSearchView } from "./search-state.ts";

type AddExerciseProps = {
  readonly view: ExerciseSearchView;
  readonly catalog: readonly SearchEntry[];
  readonly takenKeys: readonly ExerciseKey[];
  readonly rankMatches: RankExerciseMatches;
};

type ExerciseSearchCardProps = {
  readonly header: ReactNode;
  readonly children: ReactNode;
};

const ExerciseSearchCard = ({ header, children }: ExerciseSearchCardProps) => (
  <Card variant="panel">
    <CardHeader>{header}</CardHeader>
    {children}
  </Card>
);

const SearchHeader = ({ view }: { readonly view: OpenExerciseSearchView }) => {
  switch (view.kind) {
    case "first-exercise":
      return <Text variant="title">Start with your first exercise</Text>;
    case "searching":
      return (
        <>
          <Text variant="title">Add exercise</Text>
          <Button variant="link" onClick={view.close}>
            Cancel
          </Button>
        </>
      );
  }
};

export const AddExercise = ({
  view,
  catalog,
  takenKeys,
  rankMatches,
}: AddExerciseProps) => {
  switch (view.kind) {
    case "closed":
      return (
        <div className="add-exercise">
          <Button variant="dashed" onClick={view.open}>
            + Add exercise
          </Button>
        </div>
      );
    case "first-exercise":
    case "searching":
      return (
        <ExerciseSearchCard header={<SearchHeader view={view} />}>
          <ExerciseSearchBody
            view={view}
            catalog={catalog}
            takenKeys={takenKeys}
            rankMatches={rankMatches}
          />
        </ExerciseSearchCard>
      );
  }
};
