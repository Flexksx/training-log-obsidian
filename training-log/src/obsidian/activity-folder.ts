export type ActivityFolder = {
  readonly getSnapshot: () => string;
  readonly subscribe: (refresh: () => void) => () => void;
};
