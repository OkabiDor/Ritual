import { useEffect, useState } from "react";
import { type Entry, type Habit, dateKey, dayResult, goalLabel } from "@/lib/habits";

/**
 * Update a habit for any day up to today. Number habits add to the day's total;
 * Yes/No and text set the day's answer. Each update can be removed to correct mistakes.
 * Saving an update closes the window; open it again for the next one.
 */
export function LogDialog({ habit, entries, initialDay, onAdd, onDelete, onClose }: {
  habit: Habit;
  entries: Entry[];
  initialDay: string; // YYYY-MM-DD
  onAdd: (day: string, value: string) => void;
  onDelete: (entryId: string) => void;
  onClose: () => void;
}) {
  const today = dateKey(new Date());
  const [day, setDay] = useState(initialDay > today ? today : initialDay);
  const [v, setV] = useState("");
  const result = dayResult(habit, entries, day);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [onClose]);

  const submit = (value: string) => {
    if (!value.trim()) return;
    onAdd(day, value.trim());
    onClose();
  };
  const isNumber = habit.answerType === "number";
  const time = (at: number) => new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-6 backdrop-blur-sm" onMouseDown={onClose}>
      <div className="w-full max-w-lg rounded border border-border bg-card p-8 font-serif shadow-2xl" onMouseDown={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">Update</p>
          <input
            type="date" max={today} value={day} aria-label="Day"
            onChange={(e) => e.target.value && setDay(e.target.value > today ? today : e.target.value)}
            className="rounded border border-input bg-background px-2 py-1 font-mono text-xs"
          />
        </div>
        <h2 className="mt-3 text-2xl font-semibold leading-tight">{habit.question}</h2>
        <p className="mt-2 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          {day === today ? "Today" : day} · {isNumber ? "total" : "answer"}{" "}
          <span className={result?.done ? "text-primary" : result && day !== today ? "text-destructive" : "text-foreground"}>{result ? result.value : "—"}</span>
          {" · goal "}{goalLabel(habit)}
        </p>

        {result && (
          <ul className="mt-4 space-y-1 border-t border-border pt-3 font-mono text-sm">
            {result.updates.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-3">
                <span><span className="text-muted-foreground">{time(e.at)}</span>  {isNumber ? `+${e.answer}` : e.answer}</span>
                <button onClick={() => onDelete(e.id)} title="Remove this update" aria-label="Remove this update"
                  className="h-6 w-6 rounded text-muted-foreground hover:bg-muted hover:text-destructive">×</button>
              </li>
            ))}
          </ul>
        )}

        {habit.answerType === "yesno" ? (
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button onClick={() => submit("Yes")} className="rounded border border-input py-3 font-mono uppercase tracking-wider hover:bg-muted">Yes</button>
            <button onClick={() => submit("No")} className="rounded border border-input py-3 font-mono uppercase tracking-wider hover:bg-muted">No</button>
          </div>
        ) : (
          <form className="mt-6 flex gap-3" onSubmit={(e) => { e.preventDefault(); submit(v); }}>
            <input
              autoFocus type={isNumber ? "number" : "text"} step="any" value={v} onChange={(e) => setV(e.target.value)}
              placeholder={isNumber ? "Add amount" : "Answer"}
              className="min-w-0 flex-1 rounded border border-input bg-background px-3 py-3 font-mono text-xl focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <button className="rounded bg-primary px-6 font-mono uppercase tracking-wider text-primary-foreground">{isNumber ? "Add" : "Save"}</button>
          </form>
        )}
        <button onClick={onClose} className="mt-5 font-mono text-xs uppercase tracking-wider text-muted-foreground hover:underline">Close</button>
      </div>
    </div>
  );
}
