import React from "react";
import { shortNotes } from "@/content/notes";
import { profile } from "@/content/profile";
import { references, type Reference } from "@/content/references";
import { BandHead, Quoted, type SectionProps } from "../parts";
import { typographic } from "../text";

const looks = [
  {
    letter: "letter-a",
    head: "letterhead",
    clip: true,
    stamp: "stamp stamp-violet stamp-verified",
  },
  {
    letter: "letter-b",
    head: "letterhead lh-b",
    clip: false,
    stamp: "stamp stamp-red stamp-verified-b",
  },
];

const Letter: React.FC<{
  reference: Reference;
  look: (typeof looks)[number];
}> = ({ reference, look }) => (
  <article className={`letter ${look.letter}`} tabIndex={0}>
    {look.clip && <div className="clip clip-letter" aria-hidden="true"></div>}
    <header className={look.head}>
      <span className="lh-name">{reference.company}</span>
      <span className="lh-sub">{reference.country}</span>
    </header>
    <p className="letter-meta">
      {reference.date}
      <br />
      Re: {profile.name}
    </p>
    <div className="letter-body">
      {reference.paragraphs.map((quotes) => (
        <p key={quotes[0].text}>
          {quotes.map((q, i) => (
            <React.Fragment key={q.text}>
              {i > 0 && " "}
              <Quoted text={q.text} emphasis={q.emphasis} />
            </React.Fragment>
          ))}
        </p>
      ))}
    </div>
    <footer className="letter-sign">
      <span className="sign-name">{typographic(reference.name)}</span>
      <span>
        {reference.title}, {reference.company}
      </span>
    </footer>
    <div className={look.stamp} aria-hidden="true">
      Verified
      <br />
      reference
    </div>
  </article>
);

const References: React.FC<SectionProps> = ({ section }) => (
  <section id={section.id} className="band">
    <BandHead section={section} />
    <div className="letters">
      {references.map((reference, i) => (
        <Letter
          key={reference.name}
          reference={reference}
          look={looks[i % looks.length]}
        />
      ))}
      <aside className="index-card sticky-note" aria-label="Note">
        <p className="pen">{shortNotes.lettersExcerpted}</p>
      </aside>
    </div>
  </section>
);

export default References;
