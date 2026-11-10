import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  type AnswerType, type Entry, type Habit,
  dueOccurrence, load, saveEntries, saveHabits, streak, dateKey,
} from "@/lib/habits";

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
  const notified = useRef(new Set<string>());

  useEffect(() => {
    const d = load();
    setHabits(d.habits);
    setEntries(d.entries);
    setReady(true);
    if ("Notification" in window) setPerm(Notification.permission);
  }, []);
  useEffect(() => { if (ready) saveHabits(habits); }, [habits, ready]);
  useEffect(() => { if (ready) saveEntries(entries); }, [entries, ready]);

  useEffect(() => {
    if (!ready) return;
    const tick = () => {
      if (prompt) return;
      const now = new Date();
      for (const h of habits) {
        const key = dueOccurrence(h, now, entries);
        if (key) {
          setPrompt({ habit: h, key });
          const tag = h.id + key;
          if (!notified.current.has(tag) && "Notification" in window && Notification.permission === "granted") {
            notified.current.add(tag);
            const n = new Notification("Ritual check-in", { body: h.question, tag, requireInteraction: true });
            n.onclick = () => { window.focus(); n.close(); };
          }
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

  const answer = (done: boolean, value: string) => {
    if (!prompt) return;
    setEntries((e) => [...e, { id: uid(), habitId: prompt.habit.id, dueKey: prompt.key, answer: value, done, at: Date.now() }]);
    setPrompt(null);
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-14 font-serif">
      <header className="mb-12 flex items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Daily rituals</p>
          <h1 className="mt-2 text-5xl font-semibold leading-none">Ritual</h1>
        </div>
        <Clock />
      </header>

      {perm !== "granted" && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded border border-accent bg-card p-4">
          <p className="text-sm">Allow notifications so check-ins reach you even when this window is behind others.</p>
          <button
            className="rounded bg-accent px-4 py-2 font-mono text-xs uppercase tracking-wider text-accent-foreground"
            onClick={async () => setPerm(await Notification.requestPermission())}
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
          />
        ))}
      </section>

      {prompt && <PromptModal habit={prompt.habit} onAnswer={answer} onLater={() => setPrompt(null)} />}
    </main>
  );
}

function Clock() {
  const [t, setT] = useState("");
  useEffect(() => {
    const f = () => setT(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    f(); const i = setInterval(f, 1000); return () => clearInterval(i);
  }, []);
  return <span className="font-mono text-3xl text-primary">{t}</span>;
}

function NewHabit({ onAdd }: { onAdd: (h: Habit) => void }) {
  const [question, setQ] = useState("");
  const [time, setTime] = useState("08:00");
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [answerType, setType] = useState<AnswerType>("yesno");
  const input = "w-full rounded border border-input bg-card px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring";

  return (
    <form
      className="space-y-5 rounded border border-border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!question.trim()) return;
        onAdd({ id: uid(), question: question.trim(), time, days, answerType, createdAt: Date.now(), active: true });
        setQ("");
      }}
    >
      <label className="block">
        <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Question</span>
        <input className={input + " mt-1 text-xl"} placeholder="How many pages did you read last night?" value={question} onChange={(e) => setQ(e.target.value)} />
      </label>
      <div className="grid gap-5 sm:grid-cols-3">
        <label className="block">
          <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Time</span>
          <input type="time" className={input + " mt-1 font-mono"} value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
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
      <button className="rounded bg-primary px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-primary-foreground">Schedule</button>
    </form>
  );
}

function HabitRow({ habit, entries, onToggle, onDelete, onAskNow }: {
  habit: Habit; entries: Entry[]; onToggle: () => void; onDelete: () => void; onAskNow: () => void;
}) {
  const mine = entries.filter((e) => e.habitId === habit.id).sort((a, b) => b.at - a.at);
  const total = mine.length;
  const done = mine.filter((e) => e.done).length;
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i)); const k = dateKey(d);
    return mine.find((e) => e.dueKey === k);
  });
  return (
    <article className={`rounded border border-border bg-card p-5 ${habit.active ? "" : "opacity-50"}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xl">{habit.question}</p>
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            {habit.time} · {habit.days.length === 0 ? "once" : habit.days.length === 7 ? "every day" : habit.days.sort().map((d) => DAYS[d]).join(" ")}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-2xl text-accent">{streak(habit, entries, new Date())}</p>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">streak · {done}/{total}</p>
        </div>
      </div>
      <div className="mt-4 flex gap-1">
        {last14.map((e, i) => (
          <div key={i} title={e?.answer} className={`h-5 flex-1 rounded-sm ${e ? (e.done ? "bg-primary" : "bg-destructive/60") : "bg-muted"}`} />
        ))}
      </div>
      {mine.length > 0 && (
        <p className="mt-3 font-mono text-xs text-muted-foreground">
          Recent: {mine.slice(0, 5).map((e) => `${e.dueKey.slice(5)} → ${e.answer}`).join("  ·  ")}
        </p>
      )}
      <div className="mt-4 flex gap-4 font-mono text-xs uppercase tracking-wider">
        <button onClick={onAskNow} className="text-primary underline-offset-4 hover:underline">Ask now</button>
        <button onClick={onToggle} className="text-muted-foreground hover:underline">{habit.active ? "Pause" : "Resume"}</button>
        <button onClick={onDelete} className="text-destructive hover:underline">Delete</button>
      </div>
    </article>
  );
}

function PromptModal({ habit, onAnswer, onLater }: { habit: Habit; onAnswer: (done: boolean, v: string) => void; onLater: () => void }) {
  const [v, setV] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/60 p-6 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded border border-border bg-card p-8 shadow-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-accent">{habit.time} check-in</p>
        <h2 className="mt-3 text-3xl font-semibold leading-tight">{habit.question}</h2>
        {habit.answerType === "yesno" ? (
          <div className="mt-8 grid grid-cols-2 gap-3">
            <button onClick={() => onAnswer(true, "Yes")} className="rounded bg-primary py-3 font-mono uppercase tracking-wider text-primary-foreground">Yes</button>
            <button onClick={() => onAnswer(false, "No")} className="rounded border border-input py-3 font-mono uppercase tracking-wider">No</button>
          </div>
        ) : (
          <form className="mt-8 flex gap-3" onSubmit={(e) => { e.preventDefault(); if (!v.trim()) return; onAnswer(habit.answerType === "number" ? Number(v) > 0 : true, v.trim()); }}>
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
