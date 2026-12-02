import React from "react";
import { record } from "@/content/dossier";
import type { Story } from "@/content/stories";
import { LetterQuote } from "../LetterDialog";
import { BandHead, type SectionProps } from "../parts";
import { typographic } from "../text";
import { panelId, tabId, type CaseTabs } from "../useCaseTabs";

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CaseLink: React.FC<{ story: Story; tabs: CaseTabs }> = ({
  story,
  tabs,
}) => (
  <a
    className="case-link"
    href={`#${panelId(story.id)}`}
    data-case={tabId(story.id)}
    onClick={(e) => {
      e.preventDefault();
      tabs.select(story.id, { preventScroll: true });
      document.querySelector("#cases .band-head")?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
      history.replaceState(history.state, "", `#${panelId(story.id)}`);
    }}
  >
    Read {story.label.charAt(0).toLowerCase() + story.label.slice(1)}
  </a>
);

const Record: React.FC<SectionProps & { tabs: CaseTabs }> = ({
  section,
  tabs,
}) => (
  <section id={section.id} className="band">
    <BandHead section={section} />
    <article className="sheet register-sheet">
      <header className="form-head">
        <span className="form-title">Register of engagements</span>
        <span>Newest first</span>
      </header>
      <ol className="register">
        {record.map((entry) => (
          <li key={entry.org}>
            <span className="rg-date">{entry.dates}</span>
            <div className="rg-body">
              <h3 className="rg-org">{entry.org}</h3>
              <p className="rg-role">{entry.role}</p>
              <p className="rg-line">{typographic(entry.line)}</p>
              {entry.cases && (
                <p className="rg-links">
                  {entry.cases.map((story) => (
                    <CaseLink key={story.id} story={story} tabs={tabs} />
                  ))}
                </p>
              )}
              {entry.quote && (
                <LetterQuote quote={entry.quote} className="rg-quote" />
              )}
              {entry.note && <p className="pen rg-note">{entry.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </article>
  </section>
);

export default Record;
