import type { IsoDate } from "../../shared/iso-date.ts";
import type { SessionAddition } from "../application/ports.ts";
import type { ExerciseLog, ExerciseSet, WorkoutSession } from "../domain/workout.ts";
import * as workout from "../domain/workout.ts";
import { formatSet, parseSet } from "./set-format.ts";

export type NoteSection = {
  readonly name: string;
  readonly startLine: number;
  readonly endLine: number;
  readonly sets: readonly ExerciseSet[];
};

export type NoteDocument = {
  readonly lines: readonly string[];
  readonly sections: readonly NoteSection[];
};

type NoteHeading = {
  readonly name: string;
  readonly lineIndex: number;
};

const EXERCISE_HEADING = /^## (.+)$/;

const noteHeadings = (lines: readonly string[]): NoteHeading[] =>
  lines.flatMap((line, lineIndex) => {
    const heading = line.match(EXERCISE_HEADING);
    const name = heading?.[1];
    return name === undefined ? [] : [{ name: name.trim(), lineIndex }];
  });

const setsInLines = (lines: readonly string[]): ExerciseSet[] =>
  lines.flatMap(line => {
    const set = parseSet(line);
    return set === undefined ? [] : [set];
  });

export const parseNote = (text: string): NoteDocument => {
  const lines = text.split("\n");
  const headings = noteHeadings(lines);
  const sections = headings.map((heading, index): NoteSection => {
    const nextHeading = headings[index + 1];
    const endLine = nextHeading?.lineIndex ?? lines.length;
    return {
      name: heading.name,
      startLine: heading.lineIndex,
      endLine,
      sets: setsInLines(lines.slice(heading.lineIndex + 1, endLine)),
    };
  });
  return { lines, sections };
};

export const sessionOf = (date: IsoDate, note: NoteDocument): WorkoutSession => ({
  kind: "workout",
  date,
  exercises: note.sections.map(({ name, sets }): ExerciseLog => ({ name, sets })),
});

const validateAddition = (session: WorkoutSession, addition: SessionAddition): void => {
  switch (addition.kind) {
    case "exercise":
      workout.logExercise(session, addition.exerciseName);
      return;
    case "set":
      workout.logSet(session, addition.exerciseName, addition.set);
      return;
  }
};

const lastContentLine = (lines: readonly string[], section: NoteSection): number => {
  let last = section.startLine;
  for (let index = section.startLine; index < section.endLine; index += 1) {
    if (lines[index]?.trim()) {
      last = index;
    }
  }
  return last;
};

const appendExercise = (text: string, exerciseName: string): string => {
  const trimmed = text.trimEnd();
  return `${trimmed.length > 0 ? `${trimmed}\n\n` : ""}## ${exerciseName}\n`;
};

const appendSet = (
  note: NoteDocument,
  exerciseName: string,
  set: ExerciseSet,
): string => {
  const section = note.sections.find(section => section.name === exerciseName);
  if (section === undefined) {
    throw new workout.ExerciseNotFoundError(exerciseName);
  }
  const lines = [...note.lines];
  lines.splice(lastContentLine(note.lines, section) + 1, 0, `- ${formatSet(set)}`);
  return lines.join("\n");
};

export const applySessionAddition = (
  date: IsoDate,
  text: string,
  addition: SessionAddition,
): string => {
  const note = parseNote(text);
  validateAddition(sessionOf(date, note), addition);
  switch (addition.kind) {
    case "exercise":
      return appendExercise(text, addition.exerciseName);
    case "set":
      return appendSet(note, addition.exerciseName, addition.set);
  }
};
