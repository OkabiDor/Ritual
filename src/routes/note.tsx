import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type Habit, type WeekDay, goalLabel, weekProgress } from "@/lib/habits";
import { useCheckins } from "@/lib/use-checkins";

export const Route = createFileRoute("/note")({
  head: () => ({
    meta: [
      { title: "Ritual" },
      { name: "description", content: "This week's progress on your habit check-ins." },
      { property: "og:title", content: "Ritual" },
      { property: "og:description", content: "This week's progress on your habit check-ins." },
    ],
  }),
  component: Note,
});

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

function Note() {
  const { habits, entries, ready, prompt, answer, later } = useCheckins();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  return (
    <main className="mx-auto max-w-3xl px-6 py-6 font-serif">
      <div className="flex items-center justify-between">
        <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Your check-ins</h2>
        <Link
          to="/" title="Add or edit habits" aria-label="Add or edit habits"
          className="flex h-8 w-8 items-center justify-center rounded text-2xl leading-none text-muted-foreground hover:bg-muted hover:text-foreground"
        >+</Link>
      </div>

      <section className="mt-3 space-y-2">
        {ready && habits.length === 0 && <p className="text-muted-foreground italic">Nothing scheduled yet.</p>}
        {habits.map((h) => <HabitCard key={h.id} habit={h} week={weekProgress(h, entries, now)} />)}
      </section>

      {prompt && <PromptModal habit={prompt} onAnswer={answer} onLater={later} />}
    </main>
  );
}

function HabitCard({ habit, week }: { habit: Habit; week: ReturnType<typeof weekProgress> }) {
  return (
    <article className={`rounded border border-border bg-card px-5 py-3 ${habit.active ? "" : "opacity-50"}`}>
      <div className="flex items-baseline justify-between gap-3">
        <p className="min-w-0 truncate text-lg" title={habit.question}>{habit.question}</p>
        <p className="shrink-0 font-mono text-lg text-accent" title="Done this week / scheduled this week">
          {week.done}/{week.scheduled}
        </p>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1">
        {week.days.map((d) => <DayCell key={d.key} d={d} />)}
      </div>
    </article>
  );
}

function DayCell({ d }: { d: WeekDay }) {
  const fill = d.entry
    ? d.entry.done ? "bg-primary" : "bg-destructive/60"
    : d.scheduled
      ? d.isFuture || d.isToday ? "border border-dashed border-input" : "bg-muted"
      : "bg-transparent";
  const tip = `${d.key}${d.entry ? ` → ${d.entry.answer}` : d.scheduled ? (d.isFuture || d.isToday ? " · upcoming" : " · no answer") : " · not scheduled"}`;
  return (
    <div className="flex flex-col items-center gap-0.5" title={tip}>
      <div className={`h-3 w-full rounded-sm ${fill}`} />
      <span className={`font-mono text-[10px] leading-none ${d.isToday ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{DAYS[d.day]}</span>
    </div>
  );
}

/** Same check-in pop-up as the add/edit page. */
function PromptModal({ habit, onAnswer, onLater }: { habit: Habit; onAnswer: (v: string) => void; onLater: () => void }) {
  const [v, setV] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded border border-border bg-card p-8 shadow-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">{habit.time} check-in</p>
        <h2 className="mt-3 text-3xl font-semibold leading-tight">{habit.question}</h2>
        <p className="mt-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">Goal: {goalLabel(habit)}</p>
        {habit.answerType === "yesno" ? (
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button onClick={() => onAnswer("Yes")} className="rounded border border-input py-3 font-mono uppercase tracking-wider">Yes</button>
            <button onClick={() => onAnswer("No")} className="rounded border border-input py-3 font-mono uppercase tracking-wider">No</button>
          </div>
        ) : (
          <form className="mt-8 flex gap-3" onSubmit={(e) => { e.preventDefault(); if (!v.trim()) return; onAnswer(v.trim()); }}>
            <input autoFocus type={habit.answerType === "number" ? "number" : "text"} value={v} onChange={(e) => setV(e.target.value)}
              className="flex-1 rounded border border-input bg-background px-3 py-3 font-mono text-xl focus:outline-none focus:ring-2 focus:ring-ring" />
            <button className="rounded bg-primary px-6 font-mono uppercase tracking-wider text-primary-foreground">Save</button>
          </form>
        )}
        <button onClick={onLater} className="mt-5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:underline">Remind me later</button>
      </div>
    </div>
  );
}
