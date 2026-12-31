import type { Readable } from "svelte/store";
import type { IsoDate } from "../../domains/shared/iso-date.ts";
import type {
  Activity,
  ActivityAttendanceStatus,
} from "../../scheduled-activity/core/index.ts";
import type { DashboardState } from "./dashboard-state.ts";

export type DashboardProps = {
  readonly view: Readable<DashboardState>;
  readonly heatmapWeeks: number;
  readonly onOpenNote: (notePath: string) => void;
  readonly onStartWorkout: (today: IsoDate) => void;
  readonly onChangeAttendance: (
    activity: Activity,
    status: ActivityAttendanceStatus,
  ) => void;
};
