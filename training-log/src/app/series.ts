import type { Series } from "../design-system/types.ts";
import type { ActivityKey } from "../domains/activity/activities.ts";

export const SERIES_OF_ACTIVITY: Record<ActivityKey, Series> = {
  gym: "primary",
  capoeira: "secondary",
};
