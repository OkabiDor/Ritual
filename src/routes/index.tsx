import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  type AnswerType, type Entry, type Goal, type Habit,
  dueOccurrence, load, saveEntries, saveHabits, streak, dateKey, dayResult, meetsGoal, goalLabel, weekProgress,
} from "@/lib/habits";
import { LogDialog } from "@/components/LogDialog";
import { WeekBar, useNow } from "@/components/WeekBar";
import { DailyQuote } from "@/components/DailyQuote";
import { isDesktop, notifyCheckin } from "@/lib/desktop";
import { isAndroid, requestAndroidNotifications, shouldOpenNoteFirst, useAndroidPending } from "@/lib/android";
import { SNOOZE_MINUTES, checkinTag, isSnoozed, snooze } from "@/lib/snooze";
import { Clock } from "@/components/Clock";
import { useFitWindow } from "@/lib/use-fit-window";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Ritual — scheduled habit check-ins" },
      { name: "description", content: "Get asked your own questions at the times you choose, and track every habit." },
      { property: "og:title", content: "Ritual — scheduled habit check-ins" },
      { property: "og:description", content: "Get asked your own questions at the times you choose." },
    ],
  }),
  component: Index,
});

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];
const uid = () => Math.random().toString(36).slice(2, 10);

function Index() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState<{ habit: Habit; key: string } | null>(null);
  const [perm, setPerm] = useState<string>("default");
  const [logging, setLogging] = useState<{ habit: Habit; day: string } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (shouldOpenNoteFirst()) { void navigate({ to: "/note", replace: true }); return; }
    const d = load();
    setHabits(d.habits);
    setEntries(d.entries);
    setReady(true);
    // The desktop app sends notifications itself, so it never needs the browser's permission.
    if (isDesktop()) setPerm("granted");
    // Android asks for its own permission (Android 13+); already allowed means nothing to show.
    else if (isAndroid()) void requestAndroidNotifications().then((ok) => setPerm(ok ? "granted" : "denied"));
    else if ("Notification" in window) setPerm(Notification.permission);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { if (ready) saveHabits(habits); }, [habits, ready]);
  useEffect(() => { if (ready) saveEntries(entries); }, [entries, ready]);
  useAndroidPending(ready, setEntries, (id) => {
    const h = habits.find((x) => x.id === id);
    if (h) setPrompt({ habit: h, key: dateKey(new Date()) });
  });

  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      if (prompt) return;
      const now = new Date();
      for (const h of habits) {
        const key = dueOccurrence(h, now, entries);
        if (key && !isSnoozed(h.id, key)) {
          setPrompt({ habit: h, key });
          notifyCheckin(checkinTag(h.id, key), h.question);
          document.title = "● " + h.question;
          return;
        }
      }
      document.title = "Ritual — scheduled habit check-ins";
    };
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, [habits, entries, prompt, ready]);

  const answer = (value: string) => {
    if (!prompt) return;
    const done = meetsGoal(prompt.habit, value);
    setEntries((e) => [...e, { id: uid(), habitId: prompt.habit.id, dueKey: prompt.key, answer: value, done, at: Date.now() }]);
    setPrompt(null);
  };

  const mainRef = useRef<HTMLElement>(null);
  useFitWindow(mainRef, EDIT_WIDTH, !!prompt || !!logging);

  return (
    <main ref={mainRef} className="relative mx-auto max-w-3xl px-6 pb-14 pt-12 font-serif">
      <Link
        to="/note" title="Back to the note" aria-label="Back to the note"
        className="absolute left-2 top-2 flex h-8 w-8 items-center justify-center rounded text-2xl leading-none text-muted-foreground hover:bg-muted hover:text-foreground"
      >−</Link>
      <Clock />
      <DailyQuote className="mb-8" />
      <header className="mb-12 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Daily rituals</p>
        <h1 className="mt-2 text-5xl font-semibold leading-none">Ritual</h1>
      </header>

      {perm !== "granted" && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded border border-accent bg-card p-4">
          <p className="text-sm">
            {isAndroid()
              ? "Allow notifications so check-ins reach you, even when Ritual is closed."
              : "Allow notifications so check-ins reach you while this page is open. To keep getting them after closing it, use the Ritual desktop app, which stays in the system tray."}
          </p>
          <button
            className="rounded bg-accent px-4 py-2 font-mono text-xs uppercase tracking-wider text-accent-foreground"
            onClick={async () => setPerm(isAndroid()
              ? ((await requestAndroidNotifications()) ? "granted" : "denied")
              : await Notification.requestPermission())}
          >Enable</button>
        </div>
      )}

      <NewHabit onAdd={(h) => setHabits((x) => [...x, h])} />

      <section className="mt-12 space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Your check-ins</h2>
        {habits.length === 0 && <p className="text-muted-foreground italic">Nothing scheduled yet.</p>}
        {habits.map((h) => (
          <HabitRow
            key={h.id} habit={h} entries={entries}
            onToggle={() => setHabits((x) => x.map((y) => y.id === h.id ? { ...y, active: !y.active } : y))}
            onDelete={() => { setHabits((x) => x.filter((y) => y.id !== h.id)); setEntries((e) => e.filter((y) => y.habitId !== h.id)); }}
            onAskNow={() => setPrompt({ habit: h, key: dateKey(new Date()) })}
            onUpdate={(day) => setLogging({ habit: h, day })}
          />
        ))}
      </section>

      {prompt && <PromptModal habit={prompt.habit} onAnswer={answer} onLater={() => { snooze(prompt.habit.id, prompt.key); setPrompt(null); }} />}
      {logging && !prompt && (
        <LogDialog
          habit={logging.habit} entries={entries} initialDay={logging.day}
          onAdd={(day, value) => setEntries((e) => [...e, { id: uid(), habitId: logging.habit.id, dueKey: day, answer: value, done: meetsGoal(logging.habit, value), at: Date.now() }])}
          onDelete={(id) => setEntries((e) => e.filter((x) => x.id !== id))}
          onClose={() => setLogging(null)}
        />
      )}
    </main>
  );
}

/** Desktop window width for this page (its height follows the content). */
const EDIT_WIDTH = 560;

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
function TimePicker({ value, onChange, className }: { value: string; onChange: (v: string) => void; className: string }) {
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
        type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}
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

function NewHabit({ onAdd }: { onAdd: (h: Habit) => void }) {
  const [question, setQ] = useState("");
  const [time, setTime] = useState("08:00");
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [answerType, setType] = useState<AnswerType>("yesno");
  const [target, setTarget] = useState("");
  const [direction, setDirection] = useState<"atLeast" | "atMost">("atLeast");
  const [want, setWant] = useState(true);
  const input = "w-full rounded border border-input bg-card px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring";
  const label = "font-mono text-xs uppercase tracking-wider text-muted-foreground";

  return (
    <form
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
        const base = { id: uid(), question: question.trim(), time, days, answerType, createdAt: Date.now(), active: true };
        onAdd(goal ? { ...base, goal } : base);
        setQ("");
        setTarget("");
      }}
    >
      <label className="block">
        <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Question</span>
        <input className={input + " mt-1 text-xl"} placeholder="How many pages did you read last night?" value={question} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Time</span>
          <TimePicker value={time} onChange={setTime} className={input} />
        </div>
        <label className="block">
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Answer</span>
          <select className={input + " mt-1"} value={answerType} onChange={(e) => setType(e.target.value as AnswerType)}>
            <option value="yesno">Yes / No</option>
            <option value="number">Number</option>
            <option value="text">Text</option>
          </select>
        </label>
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Repeat {days.length === 0 && "(once)"}</span>
          <div className="mt-1 flex gap-1">
            {DAYS.map((d, i) => (
              <button
                type="button" key={i}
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
            <select className={input + " w-auto"} value={direction} onChange={(e) => setDirection(e.target.value as "atLeast" | "atMost")}>
              <option value="atLeast">At least</option>
              <option value="atMost">At most</option>
            </select>
            <input
              type="number" step="any" required className={input + " w-32 font-mono"} placeholder="e.g. 20"
              value={target} onChange={(e) => setTarget(e.target.value)}
            />
          </div>
        )}
        {answerType === "yesno" && (
          <div className="mt-1 flex gap-2">
            {[true, false].map((w) => (
              <button
                type="button" key={String(w)} onClick={() => setWant(w)}
                className={`rounded px-4 py-2 font-mono text-xs uppercase ${want === w ? "bg-primary text-primary-foreground" : "border border-input text-muted-foreground"}`}
              >{w ? "Yes" : "No"}</button>
            ))}
          </div>
        )}
        {answerType === "text" && <p className="mt-1 text-sm italic text-muted-foreground">Any answer counts as done.</p>}
      </div>
      <button className="rounded bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-primary-foreground">Schedule</button>
    </form>
  );
}

function HabitRow({ habit, entries, onToggle, onDelete, onAskNow, onUpdate }: {
  habit: Habit; entries: Entry[]; onToggle: () => void; onDelete: () => void; onAskNow: () => void; onUpdate: (day: string) => void;
}) {
  const now = useNow();
  const week = weekProgress(habit, entries, now);
  // One result per day: number answers add up over the day, others use the latest answer.
  const days = [...new Set(entries.filter((e) => e.habitId === habit.id).map((e) => e.dueKey))].sort().reverse();
  const results = days.map((k) => ({ key: k, r: dayResult(habit, entries, k)! }));
  return (
    <article className={`rounded border border-border bg-card p-5 ${habit.active ? "" : "opacity-50"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xl">{habit.question}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {habit.time} · {habit.days.length === 0 ? "once" : habit.days.length === 7 ? "every day" : habit.days.sort().map((d) => DAYS[d]).join(" ")}
            {" · goal "}{goalLabel(habit)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-2xl text-accent" title="Done this week / scheduled this week">{week.done}/{week.scheduled}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">this week · streak {streak(habit, entries, now)}</p>
        </div>
      </div>
      <WeekBar habit={habit} week={week} onOpenDay={onUpdate} className="mt-4" />
      {results.length > 0 && (
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          Recent: {results.slice(0, 5).map((x) => `${x.key.slice(5)} → ${x.r.value}`).join("  ·  ")}
        </p>
      )}
      <div className="mt-4 flex gap-4 font-mono text-xs uppercase tracking-wider">
        <button onClick={() => onUpdate(dateKey(new Date()))} className="text-primary underline-offset-4 hover:underline">Update</button>
        <button onClick={onAskNow} className="text-primary underline-offset-4 hover:underline">Ask now</button>
        <button onClick={onToggle} className="text-muted-foreground hover:underline">{habit.active ? "Pause" : "Resume"}</button>
        <button onClick={onDelete} className="text-destructive hover:underline">Delete</button>
      </div>
    </article>
  );
}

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
