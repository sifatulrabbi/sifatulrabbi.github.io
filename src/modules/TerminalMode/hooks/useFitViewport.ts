import { useLayoutEffect, useRef } from "react";

/** Keeps an element inside the part of the screen the phone keyboard leaves free. */
export function useFitViewport<T extends HTMLElement>() {
  const element = useRef<T>(null);

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const el = element.current;
    if (!viewport || !el) return;

    const fitViewport = () => {
      if (viewport.scale !== 1) return;
      el.style.height = `${viewport.height}px`;
      el.style.top = `${viewport.offsetTop}px`;
    };

    fitViewport();
    viewport.addEventListener("resize", fitViewport);
    viewport.addEventListener("scroll", fitViewport);
    return () => {
      viewport.removeEventListener("resize", fitViewport);
      viewport.removeEventListener("scroll", fitViewport);
    };
  }, []);

  return element;
}
