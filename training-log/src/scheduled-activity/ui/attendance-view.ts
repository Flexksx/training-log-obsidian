import type {
  ActivityAttendanceStatus,
  ActivityForAttendance,
  AttendanceChoice,
} from "../core/index.ts";

type Day = ActivityForAttendance["day"];
type Status = ActivityAttendanceStatus;

type AttendanceAction<Target extends Status> = {
  readonly status: Target;
  readonly primary?: true;
};

export type EditableAttendance<Target extends Status = Status> = {
  readonly kind: "editable";
  readonly actions: readonly [AttendanceAction<Target>, ...AttendanceAction<Target>[]];
};

export const ATTENDANCE_STATUS_LABELS = {
  planned: "Planned",
  attended: "Attended",
  skipped: "Skipped",
} satisfies Record<Status, string>;

type ReadOnlyAttendance = {
  readonly kind: "read-only";
  readonly hint: string;
};

type AttendanceViews = {
  [When in Day]: {
    [Current in Status]: When extends "future"
      ? ReadOnlyAttendance
      : EditableAttendance<
          Exclude<When extends "past" ? AttendanceChoice : Status, Current>
        >;
  };
};

export type AttendanceView = AttendanceViews[Day][Status];

export type AttendanceLoggerView =
  | (AttendanceView & { readonly session: ActivityForAttendance })
  | { readonly kind: "unavailable"; readonly message: string };

const MARK_ATTENDED = { status: "attended" } as const;
const SKIP_SESSION = { status: "skipped" } as const;
const RETURN_TO_PLANNED = { status: "planned" } as const;
const LOG_UNRECORDED = {
  kind: "editable",
  actions: [{ ...MARK_ATTENDED, primary: true }, SKIP_SESSION],
} as const;
const UPCOMING = {
  kind: "read-only",
  hint: "You can log attendance on the day of the session or later.",
} as const;

const attendanceViews: AttendanceViews = {
  past: {
    planned: LOG_UNRECORDED,
    attended: { kind: "editable", actions: [SKIP_SESSION] },
    skipped: { kind: "editable", actions: [MARK_ATTENDED] },
  },
  today: {
    planned: LOG_UNRECORDED,
    attended: { kind: "editable", actions: [SKIP_SESSION, RETURN_TO_PLANNED] },
    skipped: { kind: "editable", actions: [MARK_ATTENDED, RETURN_TO_PLANNED] },
  },
  future: {
    planned: UPCOMING,
    attended: UPCOMING,
    skipped: UPCOMING,
  },
};

export const attendanceViewOf = ({
  day,
  activity,
}: ActivityForAttendance): AttendanceView => attendanceViews[day][activity.status];
