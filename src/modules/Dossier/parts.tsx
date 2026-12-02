import React from "react";
import type { Section } from "@/content/dossier";
import { splitEmphasis, typographic } from "./text";

export const Emphasized: React.FC<{ text: string; emphasis?: string }> = ({
  text,
  emphasis,
}) => {
  const [before, marked, after] = splitEmphasis(
    typographic(text),
    emphasis && typographic(emphasis),
  );
  return (
    <>
      {before}
      {marked && <mark className="hl">{marked}</mark>}
      {after}
    </>
  );
};

export const Quoted: React.FC<{ text: string; emphasis?: string }> = (
  props,
) => (
  <>
    {"“"}
    <Emphasized {...props} />
    {"”"}
  </>
);

export const BandHead: React.FC<{ section: Section; titleId?: string }> = ({
  section,
  titleId,
}) => (
  <header className="band-head">
    <span className="dymo">{section.label}</span>
    <h2 className="desk-title" id={titleId}>
      {section.title}
    </h2>
  </header>
);

export type SectionProps = { section: Section };
