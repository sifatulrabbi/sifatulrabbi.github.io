import React from "react";
import { Link } from "react-router";
import { fieldNotes, sideProjects } from "@/content/dossier";
import { BandHead, type SectionProps } from "../parts";
import { typographic } from "../text";

const Now: React.FC<SectionProps> = ({ section }) => (
  <section id={section.id} className="band">
    <BandHead section={section} />
    <div className="attachments now-grid">
      <h3 className="attach-title">Attached: side projects</h3>
      {sideProjects.map((project, i) => (
        <article key={project.title} className={`index-card attach a${i + 1}`}>
          <h4>
            {project.url ? (
              <a href={project.url} target="_blank" rel="noopener">
                {project.title}
              </a>
            ) : (
              project.title
            )}
          </h4>
          <p>{typographic(project.text)}</p>
        </article>
      ))}

      <article className="sheet notes-sheet" aria-labelledby="notes-title">
        <header className="sheet-head">
          <span>Blog</span>
          <span>{fieldNotes.status}</span>
        </header>
        <h3 className="notes-title" id="notes-title">
          {fieldNotes.title}
        </h3>
        <p className="notes-latest">
          <Link to={fieldNotes.latest.path}>{fieldNotes.latest.title}</Link>
        </p>
        <p className="notes-lede">{fieldNotes.lede}</p>
        <ul className="case-list notes-list">
          {fieldNotes.topics.map((topic) => (
            <li key={topic}>{topic}</li>
          ))}
        </ul>
        <p className="pen notes-pen">{fieldNotes.note}</p>
      </article>
    </div>
  </section>
);

export default Now;
