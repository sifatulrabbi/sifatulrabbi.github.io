import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import type { SectionId } from "@/content/dossier";
import { prefersReducedMotion } from "./reducedMotion";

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
    el.scrollTo({ left, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [strip, active]);
}

const revealed = [
  ".cover",
  ".polaroid",
  ".profile-card",
  ".ref-slip",
  ".band-head",
  ".statement",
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

/**
 * Brings in what is below the screen as the reader scrolls to it. What is on
 * the screen already stays put: the page's HTML showed it before any script ran.
 */
export function useRevealOnScroll(main: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      prefersReducedMotion() ||
      !main.current
    )
      return;
    const root = document.documentElement;
    const items = Array.from(
      main.current.querySelectorAll<HTMLElement>(revealed),
    );
    const waiting = new Set<HTMLElement>();

    const show = (el: HTMLElement, delay: number) => {
      el.style.setProperty("--rv-delay", `${delay}ms`);
      el.classList.add("is-in");
      waiting.delete(el);
      revealer.unobserve(el);
    };

    const revealer = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const { top, bottom } = entry.boundingClientRect;
          if (waiting.has(el)) {
            if (entry.isIntersecting) show(el, Math.min(n++, 4) * 110);
            else if (bottom < 0) show(el, 0);
          } else if (top < window.innerHeight) {
            revealer.unobserve(el);
          } else {
            el.classList.add("rv");
            waiting.add(el);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    items.forEach((el) => revealer.observe(el));
    root.classList.add("reveal");
    const showAll = () => waiting.forEach((el) => show(el, 0));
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
