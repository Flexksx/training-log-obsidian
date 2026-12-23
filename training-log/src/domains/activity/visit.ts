import type { Duration } from "../shared/duration.ts";
import type { IsoDate } from "../shared/iso-date.ts";
import type { Activity } from "./activities.ts";
import type { Kilocalories } from "./kilocalories.ts";
import type { FieldType } from "./schedule.ts";

export const SESSION_STATUSES = ["done", "skipped"] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const parseSessionStatus = (value: unknown): SessionStatus | undefined => {
  const status = String(value ?? "")
    .trim()
    .toLowerCase();
  return SESSION_STATUSES.find(candidate => candidate === status);
};

export type Skip = {
  date: IsoDate;
  activity: Activity;
  notePath: string;
};

type VisitFields = {
  date: IsoDate;
  activity: Activity;
  notePath: string;
  duration?: Duration;
  kilocalories?: Kilocalories;
};

export class Visit {
  readonly date: IsoDate;
  readonly activity: Activity;
  readonly notePath: string;
  readonly duration?: Duration;
  readonly kilocalories?: Kilocalories;

  private constructor(fields: VisitFields) {
    this.date = fields.date;
    this.activity = fields.activity;
    this.notePath = fields.notePath;
    this.duration = fields.duration;
    this.kilocalories = fields.kilocalories;
  }

  static of(fields: VisitFields): Visit {
    return new Visit(fields);
  }

  recordedText(fields: readonly FieldType[]): string {
    return fields
      .map(field => this.fieldText(field))
      .filter(Boolean)
      .join(" · ");
  }

  private fieldText(field: FieldType): string {
    switch (field) {
      case "duration":
        return this.duration?.format() ?? "";
      case "kcal":
        return this.kilocalories?.format() ?? "";
    }
  }
}
