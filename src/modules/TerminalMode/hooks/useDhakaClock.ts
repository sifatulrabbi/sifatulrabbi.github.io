import { useLayoutEffect, useState } from "react";

const dhakaTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  timeStyle: "medium",
});

/** Empty until the page runs in the browser, so the built HTML holds no time. */
export function useDhakaClock() {
  const [time, setTime] = useState("");

  useLayoutEffect(() => {
    const tick = () => setTime(dhakaTime.format());
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return time;
}
