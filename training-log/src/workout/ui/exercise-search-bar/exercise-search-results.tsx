import { Text } from "../../../design-system/Text.tsx";
import type { SearchEntry } from "../../core/domain/exercise-catalog.ts";
import type { ExerciseKey } from "../../core/domain/exercise-key.ts";

type ExerciseSearchResultsProps = {
  readonly results: readonly SearchEntry[];
  readonly newKey: ExerciseKey | undefined;
  readonly onAdd: (key: ExerciseKey) => void;
};

type SearchOptionProps = {
  readonly label: string;
  readonly note?: string;
  readonly onSelect: () => void;
};

const SearchOption = ({ label, note, onSelect }: SearchOptionProps) => (
  <button
    type="button"
    className="add-exercise-option"
    role="option"
    onClick={onSelect}
  >
    <span>{label}</span>
    {note ? <span className="add-exercise-option-note">{note}</span> : null}
  </button>
);

export const ExerciseSearchResults = ({
  results,
  newKey,
  onAdd,
}: ExerciseSearchResultsProps) => (
  <div className="add-exercise-options" role="listbox" aria-label="Exercises">
    {results.map(entry => (
      <SearchOption
        key={entry.key.name}
        label={entry.key.name}
        note={entry.recentRank === undefined ? entry.category : "recent"}
        onSelect={() => onAdd(entry.key)}
      />
    ))}
    {newKey ? (
      <SearchOption label={`+ New: “${newKey.name}”`} onSelect={() => onAdd(newKey)} />
    ) : null}
    {!results.length && !newKey ? (
      <Text variant="muted">Type a name to search or add an exercise.</Text>
    ) : null}
  </div>
);
