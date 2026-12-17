import { useEffect, useState } from "react";

const hourIn = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  hourCycle: "h23",
});
const clockIn = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Kolkata",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

// The time in India, updated each minute. Null until mounted, so the server never prints a stale one.
export function useIndiaTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const date = new Date();
      setNow(date);
      timer = setTimeout(tick, 60_000 - (date.getTime() % 60_000) + 20);
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  if (!now) return null;
  const hour = Number(hourIn.format(now));
  return { clock: clockIn.format(now), isDay: hour >= 8 && hour < 20, isAsleep: hour >= 22 || hour < 8 };
}
