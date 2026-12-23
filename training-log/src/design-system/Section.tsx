import type { ReactNode } from "react";
import { Text } from "./Text.tsx";

type SectionProps = { title: string; note?: string; children: ReactNode };

export const Section = ({ title, note, children }: SectionProps) => (
  <section className="ds-section">
    <header className="ds-section-header">
      <h3 className="ds-section-title">{title}</h3>
      {note ? <Text variant="note">{note}</Text> : null}
    </header>
    {children}
  </section>
);
