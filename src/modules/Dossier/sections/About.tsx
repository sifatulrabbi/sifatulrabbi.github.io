import React from "react";
import { profile } from "@/content/profile";
import { BandHead, type SectionProps } from "../parts";
import { typographic } from "../text";

const About: React.FC<SectionProps> = ({ section }) => (
  <section
    id={section.id}
    className="band"
    data-tab={section.divider}
    aria-labelledby="about-title"
  >
    <BandHead section={section} titleId="about-title" />
    <article className="sheet statement">
      <header className="sheet-head">
        <span>Statement of the subject</span>
        <span>{profile.about.source}</span>
      </header>
      <div className="statement-body">
        {profile.about.paragraphs.map((p) => (
          <p key={p}>{typographic(p)}</p>
        ))}
      </div>
      <p className="pen statement-sign">{profile.name}</p>
    </article>
  </section>
);

export default About;
