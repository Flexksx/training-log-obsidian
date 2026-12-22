import type { WorkoutSession } from "../../workout/domain/workout.ts";
import type { ScheduledTrainingSession } from "./scheduled-training-session.ts";

export type Session = WorkoutSession | ScheduledTrainingSession;
export type SessionKind = Session["kind"];
