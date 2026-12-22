import type { ScheduledTrainingSession } from "./scheduled-training-session.ts";
import type { WorkoutSession } from "./workout/model.ts";

export type Session = WorkoutSession | ScheduledTrainingSession;
export type SessionKind = Session["kind"];
