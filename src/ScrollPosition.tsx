import React, { useInsertionEffect } from "react";
import { ScrollRestoration, useLocation } from "react-router";

/**
 * The browser adds a history entry without a key for each `#anchor` a reader
 * follows. React Router then takes all of those for one place, and its scroll
 * restoration undoes every jump after the first. So each gets a key of its own.
 * This listens from the start, because it has to come before the router does.
 */
if (!import.meta.env.SSR) {
  window.addEventListener("popstate", () => {
    if (history.state?.key) return;
    const key = Math.random().toString(36).slice(2);
    history.replaceState({ ...history.state, key }, "");
  });
}

/** Opens pages at the top, and puts the reader back where they were on Back and reload. */
const ScrollPosition: React.FC = () => {
  const { pathname } = useLocation();

  // The styles make jumps within a page smooth, but only on a settled page. One
  // that is opening has to start in place, not glide there. This comes before
  // the layout effect that scrolls it.
  useInsertionEffect(() => {
    const root = document.documentElement;
    delete root.dataset.settled;
    void getComputedStyle(root).scrollBehavior; // Chrome would scroll by the old value.
    const frame = requestAnimationFrame(() => (root.dataset.settled = ""));
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return <ScrollRestoration />;
};

export default ScrollPosition;
