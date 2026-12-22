import type { ExerciseSetKind } from "./workout.ts";

export const MUSCLE_GROUPS = [
  "Chest",
  "Back",
  "Shoulders",
  "Legs",
  "Arms",
  "Core",
  "Full body",
  "Cardio",
  "Mobility",
  "Other",
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export type CatalogEntry = {
  readonly name: string;
  readonly group: MuscleGroup;
  readonly kind?: ExerciseSetKind;
};
