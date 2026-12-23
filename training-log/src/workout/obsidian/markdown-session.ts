import type { IsoDate } from "../../domains/shared/iso-date.ts";
import type { SessionChange, SetChange } from "../core/application/ports.ts";
import { ExerciseKey } from "../core/domain/exercise-key.ts";
import type {
  ExerciseNotFound,
  ExerciseSet,
  WorkoutSession,
} from "../core/domain/workout.ts";
import { deserializeSet, serializeSet } from "./exercise-mapper.ts";

type SetLine = {
  readonly set: ExerciseSet;
  readonly lineIndex: number;
};

type NoteSection = {
  readonly key: ExerciseKey;
  readonly startLine: number;
  readonly endLine: number;
  readonly setLines: readonly SetLine[];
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
    return name === undefined ? [] : [{ name, lineIndex }];
  });

const setsInLines = (lines: readonly string[], startLine: number): SetLine[] =>
  lines.flatMap((line, offset) => {
    const set = deserializeSet(line);
    return set === undefined ? [] : [{ set, lineIndex: startLine + offset }];
  });

export const parseNote = (text: string): NoteDocument => {
  const lines = text.split("\n");
  const headings = noteHeadings(lines);
  const sections = headings.flatMap((heading, index): NoteSection[] => {
    const key = ExerciseKey.parse(heading.name);
    if (key === undefined) {
      return [];
    }
    const nextHeading = headings[index + 1];
    const endLine = nextHeading?.lineIndex ?? lines.length;
    const firstBodyLine = heading.lineIndex + 1;
    return [
      {
        key,
        startLine: heading.lineIndex,
        endLine,
        setLines: setsInLines(lines.slice(firstBodyLine, endLine), firstBodyLine),
      },
    ];
  });
  return { lines, sections };
};

export const sessionOf = (date: IsoDate, note: NoteDocument): WorkoutSession => ({
  kind: "workout",
  date,
  exercises: note.sections.map(({ key, setLines }) => ({
    key,
    sets: setLines.map(line => line.set),
  })),
});

const lastContentLine = (lines: readonly string[], section: NoteSection): number => {
  let last = section.startLine;
  for (let index = section.startLine; index < section.endLine; index += 1) {
    if (lines[index]?.trim()) {
      last = index;
    }
  }
  return last;
};

const appendExercise = (text: string, key: ExerciseKey): string => {
  const trimmed = text.trimEnd();
  return `${trimmed.length > 0 ? `${trimmed}\n\n` : ""}## ${key.name}\n`;
};

type NoteUpdated = { readonly status: "success"; readonly text: string };
type StaleSetTarget = {
  readonly status: "stale-set-target";
  readonly key: ExerciseKey;
};

const appendSet = (
  note: NoteDocument,
  key: ExerciseKey,
  set: ExerciseSet,
): NoteUpdated | ExerciseNotFound => {
  const section = note.sections.find(section => section.key.name === key.name);
  if (section === undefined) {
    return { status: "exercise-not-found", key };
  }
  const lines = [...note.lines];
  lines.splice(lastContentLine(note.lines, section) + 1, 0, serializeSet(set));
  return { status: "success", text: lines.join("\n") };
};

const changeSet = (
  note: NoteDocument,
  change: SetChange,
): NoteUpdated | StaleSetTarget => {
  const { key, index, expectedSets } = change.target;
  const matchingSections = note.sections.filter(
    section => section.key.name === key.name,
  );
  const [section, duplicate] = matchingSections;
  const staleTarget = { status: "stale-set-target", key } as const;
  if (section === undefined || duplicate !== undefined) {
    return staleTarget;
  }
  const targetLine = section.setLines[index];
  if (targetLine === undefined || section.setLines.length !== expectedSets.length) {
    return staleTarget;
  }
  const matchesSnapshot = section.setLines.every(({ set }, position) => {
    const expected = expectedSets[position];
    return expected !== undefined && serializeSet(set) === serializeSet(expected);
  });
  if (!matchesSnapshot) {
    return staleTarget;
  }

  const lines = [...note.lines];
  switch (change.kind) {
    case "replace-set":
      lines[targetLine.lineIndex] = serializeSet(change.set);
      break;
    case "remove-set":
      lines.splice(targetLine.lineIndex, 1);
      break;
  }
  return { status: "success", text: lines.join("\n") };
};

export const applySessionChange = (
  text: string,
  change: SessionChange,
): NoteUpdated | ExerciseNotFound | StaleSetTarget => {
  switch (change.kind) {
    case "exercise":
      return { status: "success", text: appendExercise(text, change.key) };
    case "set":
      return appendSet(parseNote(text), change.key, change.set);
    case "replace-set":
    case "remove-set":
      return changeSet(parseNote(text), change);
  }
};
