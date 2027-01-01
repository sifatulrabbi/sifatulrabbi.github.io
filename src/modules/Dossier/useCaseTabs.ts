import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { stories, type Story } from "@/content/stories";
import { prefersReducedMotion } from "./reducedMotion";

export type CaseId = Story["id"];

export const panelId = (id: CaseId) => `case-${id}`;
export const tabId = (id: CaseId) => `tab-${id}`;

export function caseFromHash(hash: string): CaseId {
  return stories.find((s) => `#${panelId(s.id)}` === hash)?.id ?? stories[0].id;
}

export function caseStep(from: CaseId, key: string): CaseId | undefined {
  const ids = stories.map((s) => s.id);
  const at = ids.indexOf(from);
  const step = (
    { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<
      string,
      number
    >
  )[key];
  if (step) return ids[(at + step + ids.length) % ids.length];
  if (key === "Home") return ids[0];
  if (key === "End") return ids[ids.length - 1];
  return undefined;
}

export type CaseTabs = ReturnType<typeof useCaseTabs>;

export function useCaseTabs() {
  const [active, setActive] = useState<CaseId>(stories[0].id);
  const [pulls, setPulls] = useState(0);
  const [asked, setAsked] = useState<CaseId>();
  const tabs = useRef(new Map<CaseId, HTMLButtonElement>());

  // The built HTML has the first case open. The browser cannot go to a case
  // that is still closed, so the page opens it, then goes there.
  useLayoutEffect(() => {
    const id = caseFromHash(window.location.hash);
    if (id === stories[0].id) return;
    setActive(id);
    setAsked(id);
  }, []);
  useLayoutEffect(() => {
    if (!asked) return;
    const panel = document.getElementById(panelId(asked));
    panel?.scrollIntoView({ behavior: "instant" });
  }, [asked]);

  const select = useCallback((id: CaseId, focus?: FocusOptions) => {
    setActive(id);
    setPulls((n) => n + 1);
    if (focus) tabs.current.get(id)?.focus(focus);
  }, []);

  /** Opens a case from elsewhere on the page: scrolls to it and puts it in the address. */
  const goTo = useCallback(
    (id: CaseId) => {
      select(id, { preventScroll: true });
      document.querySelector("#cases .band-head")?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
      history.replaceState(history.state, "", `#${panelId(id)}`);
    },
    [select],
  );

  const registerTab = useCallback(
    (id: CaseId) => (el: HTMLButtonElement | null) => {
      if (el) tabs.current.set(id, el);
      else tabs.current.delete(id);
    },
    [],
  );

  return { active, pulls, select, goTo, registerTab };
}
