import { useEffect, useState } from "react";
import { type Habit, type WeekDay, type weekProgress } from "@/lib/habits";

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

/** The current time, refreshed every minute, so the week rolls over on Sunday by itself. */
export function useNow(ms = 60000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

/**
 * This week's progress, Sunday to Saturday: green = completed; red = answered but not
 * completed yet, or a past day that was missed; dashed = not answered yet; empty = not
 * scheduled. Today fills with green as a number habit gets closer to an "at least" goal.
 * Past days and today can be clicked to update them.
 */
export function WeekBar({ habit, week, onOpenDay, className = "" }: {
  habit: Habit;
  week: ReturnType<typeof weekProgress>;
  onOpenDay?: (day: string) => void;
  className?: string;
}) {
  return (
    <div className={`grid grid-cols-7 gap-1 ${className}`}>
      {week.days.map((d) => <DayCell key={d.key} d={d} habit={habit} onOpen={onOpenDay && (() => onOpenDay(d.key))} />)}
    </div>
  );
}

function DayCell({ d, habit, onOpen }: { d: WeekDay; habit: Habit; onOpen: (() => void) | undefined }) {
  const r = d.result;
  const pending = d.isFuture || d.isToday; // still time to complete it
  const g = habit.goal;
  const partial = r && !r.done && d.isToday && g?.kind === "number" && g.direction === "atLeast" && g.target > 0
    ? Math.max(0, Math.min(1, Number(r.value) / g.target)) : null;
  const fill = r?.done ? "bg-done"
    : r ? "bg-missed" // answered, not completed (yet)
    : d.scheduled && pending ? "border border-dashed border-input" // not answered yet
    : d.scheduled ? "bg-missed" // past day, never answered
    : "bg-transparent";
  const tip = `${d.key}${r ? ` → ${r.value}` : d.scheduled ? (pending ? " · upcoming" : " · not completed") : " · not scheduled"}`;
  const label = <span className={`font-mono text-[10px] leading-none ${d.isToday ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{DAYS[d.day]}</span>;
  const bar = (
    <div className={`relative h-3 w-full overflow-hidden rounded-sm ${fill}`}>
      {partial !== null && <div className="absolute inset-y-0 left-0 bg-done" style={{ width: `${partial * 100}%` }} />}
    </div>
  );
  if (d.isFuture || !onOpen) return <div className="flex flex-col items-center gap-0.5" title={tip}>{bar}{label}</div>;
  return (
    <button type="button" onClick={onOpen} title={tip + " · click to update"} className="flex flex-col items-center gap-0.5 rounded-sm hover:opacity-70">
      {bar}{label}
    </button>
  );
}
