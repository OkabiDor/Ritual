import { useState } from "react";
import { type Habit, goalLabel } from "@/lib/habits";
import { SNOOZE_MINUTES } from "@/lib/snooze";

/** The check-in pop-up: the ritual's question, answered here or snoozed. Used by both pages. */
export function PromptModal({ habit, time, onAnswer, onLater }: {
  habit: Habit; time?: string | undefined; onAnswer: (v: string) => void; onLater: () => void;
}) {
  const [v, setV] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded border border-border bg-card p-6 shadow-2xl sm:p-8">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">{time ?? habit.time} check-in</p>
        <h2 className="mt-3 text-3xl font-semibold leading-tight">{habit.question}</h2>
        <p className="mt-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">Goal: {goalLabel(habit)}</p>
        {habit.answerType === "yesno" ? (
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button onClick={() => onAnswer("Yes")} className="rounded border border-input py-3 font-mono uppercase tracking-wider">Yes</button>
            <button onClick={() => onAnswer("No")} className="rounded border border-input py-3 font-mono uppercase tracking-wider">No</button>
          </div>
        ) : (
          <form className="mt-8 flex gap-3" onSubmit={(e) => { e.preventDefault(); if (!v.trim()) return; onAnswer(v.trim()); }}>
            <input autoFocus type={habit.answerType === "number" ? "number" : "text"} step="any" value={v} onChange={(e) => setV(e.target.value)}
              aria-label="Answer"
              className="min-w-0 flex-1 rounded border border-input bg-background px-3 py-3 font-mono text-xl focus:outline-none focus:ring-2 focus:ring-ring" />
            <button className="rounded bg-primary px-6 font-mono uppercase tracking-wider text-primary-foreground">Save</button>
          </form>
        )}
        <button onClick={onLater} className="mt-5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:underline">Remind me in {SNOOZE_MINUTES} min</button>
      </div>
    </div>
  );
}
