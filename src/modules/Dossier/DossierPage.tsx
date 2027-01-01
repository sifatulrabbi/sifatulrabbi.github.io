import React, { useRef } from "react";
import { Link } from "react-router";
import { dividers, sections, type SectionId } from "@/content/dossier";
import { pageMeta } from "@/pageMeta";
import { profilePage } from "@/structuredData";
import type { RouteHandle } from "@/routeTheme";
import "./dossier.css";
import type { SectionProps } from "./parts";
import About from "./sections/About";
import Cases from "./sections/Cases";
import Contact from "./sections/Contact";
import Exhibits from "./sections/Exhibits";
import Now from "./sections/Now";
import RecordSection from "./sections/Record";
import References from "./sections/References";
import Skills from "./sections/Skills";
import Subject from "./sections/Subject";
import { LetterDialog } from "./LetterDialog";
import { dossierMeta } from "./text";
import { useCaseTabs, type CaseTabs } from "./useCaseTabs";
import {
  useRevealOnScroll,
  useScrollSpy,
  useStripFollows,
} from "./useDeskMotion";

export const handle: RouteHandle = { theme: "dossier" };

export const meta = () =>
  pageMeta({ ...dossierMeta, path: "/", structuredData: profilePage });

const rendered: Record<
  SectionId,
  React.FC<SectionProps & { tabs: CaseTabs }>
> = {
  subject: Subject,
  about: About,
  references: References,
  cases: Cases,
  record: RecordSection,
  exhibits: Exhibits,
  skills: Skills,
  now: Now,
  contact: Contact,
};

const DossierPage: React.FC = () => {
  const main = useRef<HTMLElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const tabs = useCaseTabs();

  useRevealOnScroll(main);
  const active = useScrollSpy(main, dividers[0].id);
  useStripFollows(strip, active);

  return (
    <LetterDialog>
      <nav className="dividers" aria-label="Sections of the file">
        <Link to="/blogs" className="divider divider-blog">
          Blog
        </Link>
        <div className="divider-strip" ref={strip}>
          {dividers.map((d) => (
            <a
              key={d.id}
              href={`#${d.id}`}
              className={`divider${d.id === active ? " is-active" : ""}`}
              data-target={d.id}
            >
              {d.label}
            </a>
          ))}
        </div>
      </nav>
      <main ref={main}>
        {sections.map((section) => {
          const Section = rendered[section.id];
          return <Section key={section.id} section={section} tabs={tabs} />;
        })}
      </main>
    </LetterDialog>
  );
};

export default DossierPage;
