import type { App } from "obsidian";
import { loadScheduledActivity } from "../../scheduled-activity/obsidian/index.ts";
import { loadWorkoutsNewestFirst } from "../../workout/obsidian/index.ts";
import type { DashboardSource } from "../core/application/ports.ts";

export const createDashboardSource = (app: App, folder: string): DashboardSource => ({
  readActivity: () => loadScheduledActivity(app, folder),
  readWorkouts: () => loadWorkoutsNewestFirst(app, folder),
});
