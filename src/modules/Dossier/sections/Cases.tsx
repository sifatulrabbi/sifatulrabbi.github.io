import React from "react";
import { attribution } from "@/content/references";
import { stories, storyHeader, type Story } from "@/content/stories";
import { BandHead, Emphasized, type SectionProps } from "../parts";
import { typographic } from "../text";
import { caseStep, panelId, tabId, type CaseTabs } from "../useCaseTabs";

const CasePanel: React.FC<{
  story: Story;
  entering: boolean;
  hidden: boolean;
}> = ({ story, entering, hidden }) => {
  const head = storyHeader(story);
  return (
    <article
      className={`case sheet${entering ? " is-entering" : ""}`}
      id={panelId(story.id)}
      role="tabpanel"
      aria-labelledby={tabId(story.id)}
      hidden={hidden}
    >
      <header className="case-head">
        <span className="case-no">{story.label}</span>
        <span>{head.dates}</span>
        <span>{head.place}</span>
      </header>
      <h3 className="case-title">{typographic(story.title)}</h3>
      <p className="case-role">{head.role}</p>
      <h4 className="findings">Situation</h4>
      <p className="case-text">
        <Emphasized text={story.situation} emphasis={story.emphasis} />
      </p>
      <h4 className="findings">What he did</h4>
      <p className="case-text">
        <Emphasized text={story.whatHeDid} emphasis={story.emphasis} />
      </p>
      <h4 className="findings">Why it mattered</h4>
      <p className="case-text">
        <Emphasized text={story.whyItMattered} emphasis={story.emphasis} />
      </p>
      {story.pullQuote && (
        <figure className="quote-slip">
          <span className="pin" aria-hidden="true"></span>
          <blockquote>
            <p>{`“${typographic(story.pullQuote.text)}”`}</p>
          </blockquote>
          <figcaption>
            {typographic(attribution(story.pullQuote.reference))}
          </figcaption>
        </figure>
      )}
      {story.note && <p className="pen case-note">{story.note}</p>}
      <div className="stamp stamp-red stamp-case" aria-hidden="true">
        Filed
      </div>
    </article>
  );
};

const Cases: React.FC<SectionProps & { tabs: CaseTabs }> = ({
  section,
  tabs,
}) => (
  <section id={section.id} className="band">
    <BandHead section={section} />
    <div className="cabinet">
      <div className="ledger-wrap">
        <p className="pen ledger-hint">Pick a case to pull its file</p>
        <ol className="ledger" role="tablist" aria-label="Cases">
          {stories.map((story) => {
            const selected = story.id === tabs.active;
            return (
              <li key={story.id}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={panelId(story.id)}
                  id={tabId(story.id)}
                  className="ledger-row"
                  tabIndex={selected ? 0 : -1}
                  ref={tabs.registerTab(story.id)}
                  onClick={() => tabs.select(story.id)}
                  onKeyDown={(e) => {
                    const next = caseStep(story.id, e.key);
                    if (!next) return;
                    e.preventDefault();
                    tabs.select(next, {});
                  }}
                >
                  <span className="lr-date">{story.label}</span>
                  <span className="lr-org">{typographic(story.title)}</span>
                  <span className="lr-role">{storyHeader(story).ledger}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="case-stack">
        {stories.map((story) => {
          const selected = story.id === tabs.active;
          return (
            <CasePanel
              key={`${story.id}-${selected ? tabs.pulls : 0}`}
              story={story}
              hidden={!selected}
              entering={selected && tabs.pulls > 0}
            />
          );
        })}
      </div>
    </div>
  </section>
);

export default Cases;
