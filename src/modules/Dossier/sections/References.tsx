import React from "react";
import { references } from "@/content/references";
import { LetterLink } from "../LetterDialog";
import { BandHead, type SectionProps } from "../parts";
import { typographic } from "../text";
import ToptalBadge from "../ToptalBadge";

const References: React.FC<SectionProps> = ({ section }) => (
  <section id={section.id} className="band refs-band">
    <div className="refs-line">
      <BandHead section={section} />
      <ul className="ref-envelopes" aria-label="Letters on file">
        {references.map((reference) => (
          <li key={reference.name}>
            <LetterLink
              reference={reference}
              className="ref-envelope"
              label={`Open the letter from ${typographic(reference.name)}, ${reference.company}`}
            >
              <span className="env-name">{typographic(reference.name)}</span>
              <span className="env-company">{reference.company}</span>
              <span className="env-seal" aria-hidden="true"></span>
            </LetterLink>
          </li>
        ))}
      </ul>
      <ToptalBadge />
    </div>
  </section>
);

export default References;
