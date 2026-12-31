import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

/** Opens each page at the top. Back and forward keep the browser's position. */
export function useStartAtTop() {
  const { pathname } = useLocation();
  const navigation = useNavigationType();

  useLayoutEffect(() => {
    if (navigation !== "POP") window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, navigation]);
}
