import type { KeyboardEvent } from "react";
import { Button } from "../../../design-system/Button.tsx";
import { Card } from "../../../design-system/Card.tsx";
import { CardBody } from "../../../design-system/CardBody.tsx";
import { CardHeader } from "../../../design-system/CardHeader.tsx";
import { Chip } from "../../../design-system/Chip.tsx";
import { SearchField } from "../../../design-system/SearchField.tsx";
import { Text } from "../../../design-system/Text.tsx";
import type { RankExerciseMatches } from "../../core/application/ports.ts";
import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
import type { ExerciseKey } from "../../core/domain/exercise-key.ts";
import { exerciseToAdd, searchResultsOf } from "./add-exercise.ts";
import type { ExerciseSearchView, OpenExerciseSearchView } from "./search-state.ts";

type AddExerciseProps = {
  view: ExerciseSearchView;
  catalog: readonly SearchEntry[];
  takenKeys: readonly ExerciseKey[];
  rankMatches: RankExerciseMatches;
};

const focusOnMountOf = (view: OpenExerciseSearchView): boolean => {
  switch (view.kind) {
    case "first-exercise":
      return false;
    case "searching":
      return true;
  }
};

type SearchBodyProps = {
  view: OpenExerciseSearchView;
  catalog: readonly SearchEntry[];
  takenKeys: readonly ExerciseKey[];
  rankMatches: RankExerciseMatches;
};

const SearchBody = ({ view, catalog, takenKeys, rankMatches }: SearchBodyProps) => {
  const { results, typed, newKey } = searchResultsOf(
    catalog,
    takenKeys,
    view.query,
    rankMatches,
  );

  const addTopResult = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || typed === undefined) {
      return;
    }
    view.add(exerciseToAdd(results, catalog, typed));
  };

  return (
    <CardBody>
      <SearchField
        value={view.query}
        placeholder={'Search, for example "bp" or "inc db"'}
        focusOnMount={focusOnMountOf(view)}
        onChange={view.changeQuery}
        onKeyDown={addTopResult}
      />
      <div className="add-exercise-chips">
        {results.map(entry => (
          <Chip
            key={entry.key.name}
            variant="default"
            onClick={() => view.add(entry.key)}
          >
            <span>{entry.key.name}</span>
            <Text variant="note">
              {entry.recentRank === undefined ? entry.category : "recent"}
            </Text>
          </Chip>
        ))}
        {newKey ? (
          <Chip variant="primary" onClick={() => view.add(newKey)}>
            + New: “{newKey.name}”
          </Chip>
        ) : null}
        {!results.length && !newKey ? (
          <Text variant="muted">Type a name to search or add an exercise.</Text>
        ) : null}
      </div>
    </CardBody>
  );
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
      return (
        <Card variant="selected">
          <CardHeader>
            <Text variant="title">Start with your first exercise</Text>
          </CardHeader>
          <SearchBody
            view={view}
            catalog={catalog}
            takenKeys={takenKeys}
            rankMatches={rankMatches}
          />
        </Card>
      );
    case "searching":
      return (
        <Card variant="selected">
          <CardHeader>
            <Text variant="title">Add exercise</Text>
            <Button variant="link" onClick={view.close}>
              Cancel
            </Button>
          </CardHeader>
          <SearchBody
            view={view}
            catalog={catalog}
            takenKeys={takenKeys}
            rankMatches={rankMatches}
          />
        </Card>
      );
  }
};
