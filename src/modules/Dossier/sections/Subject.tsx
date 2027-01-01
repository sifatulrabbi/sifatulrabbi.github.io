import React from "react";
import { Link } from "react-router";
import {
  featuredReference,
  fieldNotes,
  resumeRequest,
} from "@/content/dossier";
import { shortNotes } from "@/content/notes";
import { profile } from "@/content/profile";
import { attribution } from "@/content/references";
import portrait from "@/assets/dossier/me.jpg";
import { LetterLink } from "../LetterDialog";
import { Quoted } from "../parts";
import {
  coverLabel,
  fileLabel,
  mailto,
  resumeMailto,
  social,
  spokenLanguages,
  typographic,
} from "../text";

const Subject: React.FC = () => {
  const linkedIn = social("LinkedIn");
  const gitHub = social("GitHub");

  return (
    <section id="subject" className="hero">
      <div className="folder">
        <div className="folder-tab" aria-hidden="true">
          <span>{fileLabel(profile.name)}</span>
          <span className="tab-no">File SR-21</span>
        </div>
        <div className="folder-back"></div>

        <article className="sheet main-sheet">
          <header className="sheet-head">
            <span>Personal file</span>
            <span>Updated {profile.updated}</span>
          </header>
          <h1 className="name">{profile.name}</h1>
          <p className="title-line">{profile.hero.title}</p>
          <p className="positioning">{typographic(profile.oneLiner)}</p>
          <p className="summary">{typographic(profile.summary)}</p>

          <dl className="fields">
            <div>
              <dt>Based in</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>{profile.hours}</dd>
            </div>
            <div>
              <dt>Looking for</dt>
              <dd>{profile.lookingFor}</dd>
            </div>
          </dl>

          <div className="actions">
            <a className="btn-ink" href={mailto}>
              {profile.contact.email}
            </a>
            <a className="btn-plain" href={resumeMailto}>
              {resumeRequest.label}
            </a>
            <a
              className="btn-plain"
              href={linkedIn.url}
              target="_blank"
              rel="noopener"
            >
              {linkedIn.label}
            </a>
            <a
              className="btn-plain"
              href={gitHub.url}
              target="_blank"
              rel="noopener"
            >
              {gitHub.label}
            </a>
          </div>

          <div className="stamp stamp-red stamp-open" aria-hidden="true">
            Open to
            <br />
            new
            <br />
            teams
          </div>
        </article>

        <div className="cover">
          <div className="cover-face cover-outside" aria-hidden="true">
            <div className="cover-label">
              <span className="cl-small">Personal file</span>
              <span className="cl-big">{coverLabel(profile.name)}</span>
              <span className="cl-small">{profile.hero.title}</span>
            </div>
            <div className="stamp stamp-red stamp-confidential">
              For hiring eyes
            </div>
          </div>
          <div className="cover-face cover-inside">
            <div className="coffee-ring" aria-hidden="true"></div>
            <Link to={fieldNotes.latest.path} className="latest-slip">
              <span className="latest-label">{fieldNotes.latestLabel}</span>{" "}
              <span className="latest-title">
                {typographic(fieldNotes.latest.title)}
              </span>
            </Link>
            <figure className="polaroid">
              <div className="clip" aria-hidden="true"></div>
              <img
                src={portrait}
                alt={profile.photo.alt}
                width="450"
                height="450"
              />
              <figcaption>{profile.photo.caption}</figcaption>
            </figure>

            <aside
              className="index-card profile-card"
              aria-label="Subject profile"
            >
              <h2 className="card-title">Subject profile</h2>
              <dl>
                <dt>Degree</dt>
                <dd>{profile.education.degree}</dd>
                <dt>Coding</dt>
                <dd>{profile.education.coding}</dd>
                <dt>Speaks</dt>
                <dd>{spokenLanguages(profile.spokenLanguages)}</dd>
              </dl>
              <p className="pen pen-note">{shortNotes.studiedPeople}</p>
            </aside>

            <LetterLink
              reference={featuredReference.reference}
              className="ref-slip"
            >
              <span className="pin" aria-hidden="true"></span>
              <span className="slip-head">
                Reference on file, {featuredReference.reference.date}
              </span>
              <blockquote>
                <Quoted
                  text={featuredReference.text}
                  emphasis={featuredReference.emphasis}
                />
              </blockquote>
              <span className="slip-cite">
                {typographic(attribution(featuredReference.reference))}
              </span>
              <span className="slip-more">
                Read the full letter <span aria-hidden="true">→</span>
              </span>
              <span className="stamp stamp-violet stamp-rec" aria-hidden="true">
                Recommended
              </span>
            </LetterLink>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Subject;
