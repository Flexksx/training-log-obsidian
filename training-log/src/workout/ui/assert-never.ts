export const assertNever = (value: never): never => {
  throw new Error(`Unexpected view state: ${JSON.stringify(value)}`);
};
