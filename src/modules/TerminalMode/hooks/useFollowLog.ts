import { useLayoutEffect, useRef } from "react";
import type { TerminalHistory } from "@/types";

/** Scrolls the log to the start of the latest entry, and keeps it there on resize. */
export function useFollowLog(history: TerminalHistory[]) {
  const log = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const pane = log.current;
    if (!pane) return;
    const latest = pane.lastElementChild;
    if (!(latest instanceof HTMLElement)) return;
    pane.scrollTop = latest.offsetTop;
    if (!history.length) return;

    let previousHeight = pane.clientHeight;
    const observer = new ResizeObserver(() => {
      const wasAtBottom =
        pane.scrollTop + previousHeight >= pane.scrollHeight - 1;
      if (wasAtBottom) pane.scrollTop = latest.offsetTop;
      previousHeight = pane.clientHeight;
    });
    observer.observe(pane);
    return () => observer.disconnect();
  }, [history]);

  return log;
}
