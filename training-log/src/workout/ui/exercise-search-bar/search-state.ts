import type { ExerciseKey } from "../../core/domain/exercise-key.ts";

export type CatalogSearch =
  { readonly kind: "closed" } | { readonly kind: "searching"; readonly query: string };

type SearchInput = {
  readonly query: string;
  readonly changeQuery: (query: string) => void;
  readonly add: (key: ExerciseKey) => void;
};

export type ExerciseSearchView =
  | { readonly kind: "closed"; readonly open: () => void }
  | (SearchInput & { readonly kind: "first-exercise" })
  | (SearchInput & { readonly kind: "searching"; readonly close: () => void });
