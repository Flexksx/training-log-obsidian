export const WORKOUT_NOTE_TYPE = "training-log-workout";
const LEGACY_WORKOUT_NOTE_TYPE = "workout";

export const isWorkoutNoteType = (type: unknown): boolean =>
  type === WORKOUT_NOTE_TYPE || type === LEGACY_WORKOUT_NOTE_TYPE;
