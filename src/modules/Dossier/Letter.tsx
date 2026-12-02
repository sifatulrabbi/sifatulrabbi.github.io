import React from "react";
import { profile } from "@/content/profile";
import { references, type Reference } from "@/content/references";
import { Quoted } from "./parts";
import { typographic } from "./text";

const looks = [
  {
    letter: "letter-a",
    head: "letterhead",
    stamp: "stamp stamp-violet stamp-verified",
  },
  {
    letter: "letter-b",
    head: "letterhead lh-b",
    stamp: "stamp stamp-red stamp-verified-b",
  },
];

const lookOf = (reference: Reference) =>
  looks[Math.max(references.indexOf(reference), 0) % looks.length];

export const Letter: React.FC<{
  reference: Reference;
  className?: string;
  titleId?: string;
}> = ({ reference, className = "", titleId }) => {
  const look = lookOf(reference);
  return (
    <article className={`letter ${look.letter} ${className}`.trim()}>
      <header className={look.head}>
        <span className="lh-name" id={titleId}>
          {reference.company}
        </span>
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
};
