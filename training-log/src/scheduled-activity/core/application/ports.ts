import type { Activity } from "../domain/activity.ts";

export type SaveActivityStatus = (activity: Activity) => Promise<void>;
