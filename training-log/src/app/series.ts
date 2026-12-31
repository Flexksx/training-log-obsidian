import { GYM } from "../dashboard/core/index.ts";
import type { Series } from "../design-system/types.ts";

export const seriesOfActivity = (key: string): Series =>
  key === GYM.key ? "primary" : "secondary";

export const ACTIVITY_LEGEND = [
  { variant: "primary", label: GYM.label },
  { variant: "secondary", label: "Other activities" },
] as const;
