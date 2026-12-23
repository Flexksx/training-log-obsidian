import type { WorkoutSession } from "../../../workout/core/domain/workout.ts";
import type { ScheduledTrainingSession } from "./scheduled-training-session.ts";

export type Session = WorkoutSession | ScheduledTrainingSession;
export type SessionKind = Session["kind"];
