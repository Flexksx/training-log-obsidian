import type { Duration } from "../../domains/shared/duration.ts";
import type { IsoDate } from "../../domains/shared/iso-date.ts";

export const GYM = { key: "gym", label: "Gym" } as const;

export type Visit = {
  readonly date: IsoDate;
  readonly activity: { readonly key: string; readonly label: string };
  readonly notePath: string;
  readonly duration?: Duration;
};
