import { useEffect, useState } from "react";

/** Current time, 24-hour (HH:MM), in the top-right corner of the page. */
export function Clock({ className = "absolute right-4 top-2 font-mono text-2xl leading-8 text-primary" }: { className?: string }) {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }));
    f(); const i = setInterval(f, 1000); return () => clearInterval(i);
  }, []);
  return <span className={className}>{t}</span>;
}
