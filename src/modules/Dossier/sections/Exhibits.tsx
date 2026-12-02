import React from "react";
import { exhibits, type Exhibit } from "@/content/dossier";
import { BandHead, type SectionProps } from "../parts";
import { figureSpacing, typographic } from "../text";

const Figure: React.FC<{ exhibit: Exhibit }> = ({ exhibit }) => (
  <span className="tag-fig">
    {figureSpacing(exhibit.figure)}
    {exhibit.unit && <small>{exhibit.unit}</small>}
    {exhibit.figureTo && (
      <>
        <span className="arrow">to</span>
        {figureSpacing(exhibit.figureTo)}
      </>
    )}
  </span>
);

const Exhibits: React.FC<SectionProps> = ({ section }) => (
  <section id={section.id} className="band">
    <BandHead section={section} />
    <ul className="tags">
      {exhibits.map((exhibit, i) => (
        <li key={exhibit.id} className={`tag t${i + 1}`}>
          <span className="tag-ex">Exhibit {exhibit.id}</span>
          <Figure exhibit={exhibit} />
          <span className="tag-cap">{typographic(exhibit.caption)}</span>
        </li>
      ))}
    </ul>
  </section>
);

export default Exhibits;
