import type { ExerciseKey } from "../../core/domain/exercise-key.ts";

export type CatalogSearch =
  | { readonly kind: "closed" }
  | { readonly kind: "searching"; readonly query: string };

export const closedSearch = (): CatalogSearch => ({ kind: "closed" });

export const searchFor = (query: string): CatalogSearch => ({
  kind: "searching",
  query,
});

type SearchInput = {
  readonly query: string;
  readonly changeQuery: (query: string) => CatalogSearch;
  readonly add: (key: ExerciseKey) => void;
};

export type ExerciseSearchView =
  | { readonly kind: "closed"; readonly open: () => CatalogSearch }
  | (SearchInput & { readonly kind: "first-exercise" })
  | (SearchInput & {
      readonly kind: "searching";
      readonly close: () => CatalogSearch;
    });

export type OpenExerciseSearchView = Exclude<
  ExerciseSearchView,
  { readonly kind: "closed" }
>;

export type SearchViewActions = {
  readonly changeQuery: (query: string) => CatalogSearch;
  readonly add: (key: ExerciseKey) => void;
  readonly close: () => CatalogSearch;
};

const queryOf = (search: CatalogSearch): string => {
  switch (search.kind) {
    case "closed":
      return "";
    case "searching":
      return search.query;
  }
};

export const searchViewOf = (
  search: CatalogSearch,
  takenKeys: readonly ExerciseKey[],
  actions: SearchViewActions,
): ExerciseSearchView => {
  if (takenKeys.length === 0) {
    return {
      kind: "first-exercise",
      query: queryOf(search),
      changeQuery: actions.changeQuery,
      add: actions.add,
    };
  }
  switch (search.kind) {
    case "closed":
      return { kind: "closed", open: () => actions.changeQuery("") };
    case "searching":
      return {
        kind: "searching",
        query: search.query,
        changeQuery: actions.changeQuery,
        add: actions.add,
        close: actions.close,
      };
  }
};
