import React, { useEffect, useLayoutEffect, useRef } from "react";
import { dividers, sections, type SectionId } from "@/content/dossier";
import { usePageMeta } from "@/hooks/usePageMeta";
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
import { pageMeta } from "./text";
import { useCaseTabs, type CaseTabs } from "./useCaseTabs";
import {
  useRevealOnScroll,
  useScrollSpy,
  useStripFollows,
} from "./useDeskMotion";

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

function useDossierDocument() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("dossier");
    return () => root.classList.remove("dossier");
  }, []);
}

function useHashOnArrival() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id)
      document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);
}

const DossierPage: React.FC = () => {
  const main = useRef<HTMLElement>(null);
  const strip = useRef<HTMLElement>(null);
  const tabs = useCaseTabs();

  useDossierDocument();
  usePageMeta(pageMeta);
  useRevealOnScroll(main);
  useHashOnArrival();
  const active = useScrollSpy(main, dividers[0].id);
  useStripFollows(strip, active);

  return (
    <LetterDialog>
      <nav className="dividers" aria-label="Sections of the file" ref={strip}>
        {dividers.map((d, i) => (
          <a
            key={d.id}
            href={`#${d.id}`}
            className={`divider d${i + 1}${d.id === active ? " is-active" : ""}`}
            data-target={d.id}
          >
            {d.label}
          </a>
        ))}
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
