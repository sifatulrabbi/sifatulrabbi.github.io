import { useLayoutEffect } from "react";
import "./desk.css";

/** Puts the page on the desk. `page` scopes the styles only that page uses. */
export function useDesk(page?: string) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const classes = page ? ["desk", page] : ["desk"];
    root.classList.add(...classes);
    return () => root.classList.remove(...classes);
  }, [page]);
}
