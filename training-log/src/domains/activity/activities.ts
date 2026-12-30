const LEGACY_WORKOUT_NOTE_TYPE = "workout";

export const GYM = {
  key: "gym",
  label: "Gym",
  noteType: "training-log-workout",
  noteTitle: "Workout",
} as const;
export const CAPOEIRA = {
  key: "capoeira",
  label: "Capoeira",
  noteType: "capoeira",
  noteTitle: "Capoeira",
} as const;
export const ACTIVITIES = [GYM, CAPOEIRA] as const;

export type Activity = (typeof ACTIVITIES)[number];
export type ActivityKey = Activity["key"];

export const activityOfNoteType = (noteType: unknown): Activity | undefined =>
  noteType === LEGACY_WORKOUT_NOTE_TYPE
    ? GYM
    : ACTIVITIES.find(activity => activity.noteType === noteType);

export const activityOfName = (value: unknown): Activity | undefined => {
  const name = String(value ?? "")
    .trim()
    .toLowerCase();
  return ACTIVITIES.find(
    activity => activity.key === name || activity.label.toLowerCase() === name,
  );
};

export const activityLabel = (key: ActivityKey): string =>
  ACTIVITIES.find(activity => activity.key === key)?.label ?? key;
