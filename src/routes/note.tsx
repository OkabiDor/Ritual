import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { type Habit, dateKey, goalLabel, weekProgress } from "@/lib/habits";
import { useCheckins } from "@/lib/use-checkins";
import { SNOOZE_MINUTES } from "@/lib/snooze";
import { LogDialog } from "@/components/LogDialog";
import { WeekBar, useNow } from "@/components/WeekBar";
import { DailyQuote } from "@/components/DailyQuote";
import { Clock } from "@/components/Clock";
import { useFitWindow } from "@/lib/use-fit-window";

/** Desktop window width for the main page (its height follows the content). */
const NOTE_WIDTH = 460;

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

function Note() {
  const { habits, entries, ready, prompt, answer, later, addUpdate, removeUpdate } = useCheckins();
  const [logging, setLogging] = useState<{ habit: Habit; day: string } | null>(null);
  const now = useNow();
  const mainRef = useRef<HTMLElement>(null);
  useFitWindow(mainRef, NOTE_WIDTH, !!prompt || !!logging);

  return (
    <main ref={mainRef} className="relative mx-auto max-w-3xl px-6 pb-6 pt-12 font-serif">
      <Link
        to="/" title="Add or edit habits" aria-label="Add or edit habits"
        className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded text-2xl leading-none text-muted-foreground hover:bg-muted hover:text-foreground"
      >+</Link>
      <Clock />
      <DailyQuote className="mb-6" />
      <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Your check-ins</h2>

      <section className="mt-3 space-y-2">
        {ready && habits.length === 0 && <p className="text-muted-foreground italic">Nothing scheduled yet.</p>}
        {habits.map((h) => (
          <HabitCard key={h.id} habit={h} week={weekProgress(h, entries, now)} onOpen={(day) => setLogging({ habit: h, day })} />
        ))}
      </section>

      {prompt && <PromptModal habit={prompt} onAnswer={answer} onLater={later} />}
      {logging && !prompt && (
        <LogDialog
          habit={logging.habit} entries={entries} initialDay={logging.day}
          onAdd={(day, value) => addUpdate(logging.habit, day, value)}
          onDelete={removeUpdate}
          onClose={() => setLogging(null)}
        />
      )}
    </main>
  );
}

function HabitCard({ habit, week, onOpen }: { habit: Habit; week: ReturnType<typeof weekProgress>; onOpen: (day: string) => void }) {
  return (
    <article className={`rounded border border-border bg-card px-5 py-3 ${habit.active ? "" : "opacity-50"}`}>
      <button
        type="button" onClick={() => onOpen(dateKey(new Date()))} title="Update today"
        className="flex w-full items-baseline justify-between gap-3 text-left hover:opacity-70"
      >
        <span className="min-w-0 truncate text-lg">{habit.question}</span>
        <span className="shrink-0 font-mono text-lg text-accent" title="Done this week / scheduled this week">
          {week.done}/{week.scheduled}
        </span>
      </button>
      <WeekBar habit={habit} week={week} onOpenDay={onOpen} className="mt-2" />
    </article>
  );
}

/** Same check-in pop-up as the add/edit page. */
function PromptModal({ habit, onAnswer, onLater }: { habit: Habit; onAnswer: (v: string) => void; onLater: () => void }) {
  const [v, setV] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded border border-border bg-card p-6 shadow-2xl sm:p-8">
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
              className="min-w-0 flex-1 rounded border border-input bg-background px-3 py-3 font-mono text-xl focus:outline-none focus:ring-2 focus:ring-ring" />
            <button className="rounded bg-primary px-6 font-mono uppercase tracking-wider text-primary-foreground">Save</button>
          </form>
        )}
        <button onClick={onLater} className="mt-5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:underline">Remind me in {SNOOZE_MINUTES} min</button>
      </div>
    </div>
  );
}
