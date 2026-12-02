import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import type { SectionId } from "@/content/dossier";

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useScrollSpy(
  main: RefObject<HTMLElement | null>,
  initial: SectionId,
): SectionId {
  const [active, setActive] = useState<SectionId>(initial);

  useEffect(() => {
    const sections = Array.from(
      main.current?.querySelectorAll<HTMLElement>(":scope > section") ?? [],
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          setActive((el.dataset.tab ?? el.id) as SectionId);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [main]);

  return active;
}

export function useStripFollows(
  strip: RefObject<HTMLElement | null>,
  active: SectionId,
) {
  useEffect(() => {
    const el = strip.current;
    if (!el || el.scrollWidth <= el.clientWidth + 1) return;
    const tab = el.querySelector<HTMLElement>(".divider.is-active");
    if (!tab) return;
    const left = tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2;
    el.scrollTo({ left, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [strip, active]);
}

const revealed = [
  ".cover",
  ".polaroid",
  ".profile-card",
  ".ref-slip",
  ".band-head",
  ".statement",
  ".letter",
  ".sticky-note",
  ".ledger-hint",
  ".ledger",
  ".case-stack",
  ".register-sheet",
  ".tag",
  ".form-sheet",
  ".attach-title",
  ".attach",
  ".notes-sheet",
  ".envelope",
].join(", ");

const landingWait: [string, number][] = [
  [".cover", 480],
  [".polaroid", 880],
  [".profile-card", 1020],
  [".ref-slip", 1160],
];

export function useRevealOnScroll(main: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (!("IntersectionObserver" in window) || reducedMotion() || !main.current)
      return;
    const root = document.documentElement;
    const t0 = performance.now();
    const items = Array.from(
      main.current.querySelectorAll<HTMLElement>(revealed),
    );

    const show = (el: HTMLElement, delay: number) => {
      if (delay > 0)
        el.style.setProperty("--rv-delay", `${Math.round(delay)}ms`);
      el.classList.add("is-in");
      revealer.unobserve(el);
    };

    const revealer = new IntersectionObserver(
      (entries) => {
        const elapsed = performance.now() - t0;
        let n = 0;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            const wait = landingWait.find(([sel]) => el.matches(sel));
            show(
              el,
              Math.max(wait ? wait[1] - elapsed : 0, Math.min(n++, 4) * 110),
            );
          } else if (entry.boundingClientRect.bottom < 0) {
            show(el, 0);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    items.forEach((el) => {
      el.classList.add("rv");
      revealer.observe(el);
    });
    root.classList.add("reveal");
    const showAll = () => items.forEach((el) => show(el, 0));
    window.addEventListener("beforeprint", showAll);

    return () => {
      window.removeEventListener("beforeprint", showAll);
      revealer.disconnect();
      root.classList.remove("reveal");
      items.forEach((el) => {
        el.classList.remove("rv", "is-in");
        el.style.removeProperty("--rv-delay");
      });
    };
  }, [main]);
}
