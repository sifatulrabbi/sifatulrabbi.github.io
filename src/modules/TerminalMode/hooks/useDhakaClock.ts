import { useEffect, useState } from "react";

const dhakaTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  timeStyle: "medium",
});

export function useDhakaClock() {
  const [time, setTime] = useState(() => dhakaTime.format());

  useEffect(() => {
    const interval = setInterval(() => setTime(dhakaTime.format()), 1000);
    return () => clearInterval(interval);
  }, []);

  return time;
}
