import { useEffect, useRef, useState } from "react";
import { type AnswerType, type Goal, type Habit } from "@/lib/habits";
import { uid } from "@/lib/use-checkins";

export const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const pad = (n: number) => String(n).padStart(2, "0");
const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i));

const ROW = 32; // px per number
const VISIBLE = 6; // numbers visible at once

/** A scrollable column of numbers showing VISIBLE rows; click (or Enter/Space) to pick. */
function Wheel({ label, items, value, onChange }: { label: string; items: string[]; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // Bring the selected number into view on first render.
  useEffect(() => {
    const el = ref.current;
    const i = items.indexOf(value);
    if (el && i >= 0) el.scrollTop = Math.max(0, (i - 2) * ROW);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div
      ref={ref}
      role="listbox"
      aria-label={label}
      className="w-16 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded border border-input bg-card [scrollbar-width:thin]"
      style={{ height: ROW * VISIBLE }}
    >
      {items.map((x) => {
        const on = x === value;
        return (
          <button
            type="button" key={x} role="option" aria-selected={on} onClick={() => onChange(x)}
            className={`block w-full snap-start text-center font-mono text-lg ${on ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            style={{ height: ROW }}
          >{x}</button>
        );
      })}
    </div>
  );
}

/**
 * 24-hour time field ("HH:MM"). Looks like a normal input; clicking it opens a
 * pop-up with an hour wheel (00–23) and a minute wheel (00–59).
 */
export function TimePicker({ value, onChange, className, label = "Time" }: {
  value: string; onChange: (v: string) => void; className: string; label?: string;
}) {
  const [h = "08", m = "00"] = value.split(":");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); };
  }, [open]);

  return (
    <div ref={box} className="relative mt-1">
      <button
        type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label} ${h}:${m}`} onClick={() => setOpen((o) => !o)}
        className={className + " text-left font-mono"}
      >{h}:{m}</button>
      {open && (
        <div className="absolute left-0 top-full z-20 mt-1 flex items-center gap-2 rounded border border-border bg-card p-2 shadow-lg">
          <Wheel label="Hour" items={HOURS} value={h} onChange={(x) => onChange(`${x}:${m}`)} />
          <span className="font-mono text-2xl">:</span>
          <Wheel label="Minute" items={MINUTES} value={m} onChange={(x) => { onChange(`${h}:${x}`); setOpen(false); }} />
        </div>
      )}
    </div>
  );
}

/**
 * The form for a ritual. Without `initial` it schedules a new one (and clears itself after);
 * with `initial` it edits that ritual, keeping its id, start date and answers. The answer type
 * can't change once a ritual has answers (`lockType`), since old answers wouldn't fit it.
 */
export function HabitForm({ initial, lockType = false, onSubmit, onCancel }: {
  initial?: Habit;
  lockType?: boolean;
  onSubmit: (h: Habit) => void;
  onCancel?: () => void;
}) {
  const g = initial?.goal;
  const [question, setQ] = useState(initial?.question ?? "");
  const [time, setTime] = useState(initial?.time ?? "08:00");
  const [days, setDays] = useState<number[]>(initial?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const [answerType, setType] = useState<AnswerType>(initial?.answerType ?? "yesno");
  const [target, setTarget] = useState(g?.kind === "number" ? String(g.target) : "");
  const [direction, setDirection] = useState<"atLeast" | "atMost">(g?.kind === "number" ? g.direction : "atLeast");
  const [want, setWant] = useState(g?.kind === "yesno" ? g.want : true);
  const input = "w-full rounded border border-input bg-card px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring";
  const label = "font-mono text-xs uppercase tracking-wider text-muted-foreground";
  const editing = !!initial;

  return (
    <form
      aria-label={editing ? "Edit ritual" : "New ritual"}
      className="space-y-5 rounded border border-border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!question.trim()) return;
        let goal: Goal | undefined;
        if (answerType === "number") {
          if (target.trim() === "" || !Number.isFinite(Number(target))) return;
          goal = { kind: "number", target: Number(target), direction };
        } else if (answerType === "yesno") {
          goal = { kind: "yesno", want };
        }
        const base: Habit = initial
          ? { ...initial, question: question.trim(), time, days: [...days].sort(), answerType }
          : { id: uid(), question: question.trim(), time, days: [...days].sort(), answerType, createdAt: Date.now(), active: true };
        delete base.goal;
        onSubmit(goal ? { ...base, goal } : base);
        if (!editing) {
          setQ("");
          setTarget("");
        }
      }}
    >
      <label className="block">
        <span className={label}>Question</span>
        <input className={input + " mt-1 text-xl"} placeholder="How many pages did you read last night?" value={question} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <span className={label}>Time</span>
          <TimePicker value={time} onChange={setTime} className={input} />
        </div>
        <label className="block">
          <span className={label}>Answer</span>
          <select
            className={input + " mt-1 disabled:opacity-60"} value={answerType} disabled={lockType}
            title={lockType ? "Can't change once it has answers" : undefined}
            onChange={(e) => setType(e.target.value as AnswerType)}
          >
            <option value="yesno">Yes / No</option>
            <option value="number">Number</option>
            <option value="text">Text</option>
          </select>
        </label>
        <div>
          <span className={label}>Repeat {days.length === 0 && "(once)"}</span>
          <div className="mt-1 flex gap-1">
            {DAYS.map((d, i) => (
              <button
                type="button" key={i} aria-pressed={days.includes(i)} aria-label={DAY_NAMES[i]}
                onClick={() => setDays((x) => x.includes(i) ? x.filter((y) => y !== i) : [...x, i])}
                className={`h-9 w-9 rounded font-mono text-xs ${days.includes(i) ? "bg-primary text-primary-foreground" : "border border-input text-muted-foreground"}`}
              >{d}</button>
            ))}
          </div>
        </div>
      </div>
      <div>
        <span className={label}>Goal</span>
        {answerType === "number" && (
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <select className={input + " w-auto"} value={direction} aria-label="Goal direction" onChange={(e) => setDirection(e.target.value as "atLeast" | "atMost")}>
              <option value="atLeast">At least</option>
              <option value="atMost">At most</option>
            </select>
            <input
              type="number" step="any" required className={input + " w-32 font-mono"} placeholder="e.g. 20" aria-label="Goal target"
              value={target} onChange={(e) => setTarget(e.target.value)}
            />
          </div>
        )}
        {answerType === "yesno" && (
          <div className="mt-1 flex gap-2">
            {[true, false].map((w) => (
              <button
                type="button" key={String(w)} onClick={() => setWant(w)} aria-pressed={want === w}
                className={`rounded px-4 py-2 font-mono text-xs uppercase ${want === w ? "bg-primary text-primary-foreground" : "border border-input text-muted-foreground"}`}
              >{w ? "Yes" : "No"}</button>
            ))}
          </div>
        )}
        {answerType === "text" && <p className="mt-1 text-sm italic text-muted-foreground">Any answer counts as done.</p>}
        {lockType && <p className="mt-2 text-xs italic text-muted-foreground">The answer type is fixed once a ritual has answers.</p>}
      </div>
      <div className="flex items-center gap-4">
        <button className="rounded bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-primary-foreground">
          {editing ? "Save changes" : "Schedule"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="font-mono text-xs uppercase tracking-wider text-muted-foreground hover:underline">Cancel</button>
        )}
      </div>
    </form>
  );
}
