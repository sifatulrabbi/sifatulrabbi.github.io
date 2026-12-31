import { useInsertionEffect } from "react";
import { useMatches } from "react-router";
import { themeClasses } from "@/routeTheme";

/** Keeps `<html>` in the theme of the current routes. It changes before any layout effect measures the page. */
export function useRouteTheme() {
  const theme = themeClasses(useMatches()).join(" ");

  useInsertionEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    const classes = theme.split(" ");
    root.classList.add(...classes);
    return () => root.classList.remove(...classes);
  }, [theme]);
}
