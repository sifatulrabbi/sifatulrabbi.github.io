import { useEffect } from "react";

function sectionInAddress() {
  try {
    const id = decodeURIComponent(window.location.hash.slice(1));
    return document.getElementById(id);
  } catch {
    return null; // "#%" and the like are not valid addresses.
  }
}

/** The browser looks for the section in the address before the page has rendered, so this looks again. */
export function useSectionOnArrival() {
  useEffect(() => {
    sectionInAddress()?.scrollIntoView({ behavior: "instant" });
  }, []);
}
