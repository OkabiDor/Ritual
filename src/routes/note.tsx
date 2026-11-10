import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { type Habit, type TodayStatus, goalLabel, streak, todayStatus } from "@/lib/habits";
import { useCheckins } from "@/lib/use-checkins";

export const Route = createFileRoute("/note")({
  head: () => ({
    meta: [
      { title: "Ritual" },
      { name: "description", content: "Your habit check-ins at a glance." },
      { property: "og:title", content: "Ritual" },
      { property: "og:description", content: "Your habit check-ins at a glance." },
    ],
  }),
  component: Note,
});

// Sticky-note palette: pale yellow body, slightly deeper bar, near-black ink.
const C = { body: "#FFF7D1", bar: "#FFF2AB", ink: "#202020", faint: "#7A7560" };
const FONT = '"Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, sans-serif';

function Note() {
  const { habits, entries, ready, prompt, answer, later, askNow } = useCheckins();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  const rows = habits
    .filter((h) => h.active)
    .map((h) => ({ habit: h, status: todayStatus(h, entries, now), streak: streak(h, entries, now) }))
    .sort((a, b) => Number(a.status === "off") - Number(b.status === "off") || a.habit.time.localeCompare(b.habit.time));

  return (
    <div className="flex min-h-screen flex-col" style={{ background: C.body, color: C.ink, fontFamily: FONT }}>
      <div className="flex h-8 shrink-0 items-center px-1" style={{ background: C.bar }}>
        <Link
          to="/" title="Add or edit habits" aria-label="Add or edit habits"
          className="flex h-7 w-7 items-center justify-center rounded-sm text-xl leading-none hover:bg-black/5"
        >+</Link>
      </div>

      <ul className="flex-1 px-3.5 py-2.5 text-[15px] leading-snug">
        {ready && rows.length === 0 && <li style={{ color: C.faint }}>No check-ins yet.</li>}
        {rows.map((r) => (
          <Row key={r.habit.id} {...r} onAnswer={() => askNow(r.habit)} />
        ))}
      </ul>

      {prompt && <Prompt habit={prompt} onAnswer={answer} onLater={later} />}
    </div>
  );
}

const TITLES: Record<TodayStatus, string> = {
  done: "Done today",
  missed: "Answered, goal not met",
  due: "Waiting for your answer. Click to answer",
  later: "Later today",
  off: "Not scheduled today",
};

function Row({ habit, status, streak: s, onAnswer }: { habit: Habit; status: TodayStatus; streak: number; onAnswer: () => void }) {
  const right = status === "later" ? habit.time : s > 0 ? `${s}d` : "";
  const content = (
    <>
      <Mark status={status} />
      <span className={`flex-1 ${status === "done" ? "line-through decoration-1" : ""}`} style={status === "done" ? { color: C.faint } : undefined}>
        {habit.question}
      </span>
      {right && <span className="shrink-0 pl-2 text-xs tabular-nums" style={{ color: C.faint }}>{right}</span>}
    </>
  );
  return (
    <li className="py-1" style={{ opacity: status === "off" ? 0.45 : 1 }} title={TITLES[status]}>
      {status === "due" ? (
        <button type="button" onClick={onAnswer} className="flex w-full items-start gap-2.5 text-left hover:opacity-70">{content}</button>
      ) : (
        <div className="flex items-start gap-2.5">{content}</div>
      )}
    </li>
  );
}

/** Small checkbox-style status mark. */
function Mark({ status }: { status: TodayStatus }) {
  const box = "mt-[3px] h-[14px] w-[14px] shrink-0 rounded-[3px]";
  if (status === "done")
    return (
      <svg viewBox="0 0 14 14" className={box} aria-hidden style={{ background: C.ink }}>
        <path d="M3.5 7.2l2.3 2.3 4.7-5" fill="none" stroke={C.body} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  if (status === "missed")
    return (
      <svg viewBox="0 0 14 14" className={box} aria-hidden style={{ border: `1.25px solid ${C.faint}` }}>
        <path d="M4.5 4.5l5 5M9.5 4.5l-5 5" stroke={C.faint} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  return <span className={box} aria-hidden style={{ border: `1.25px solid ${status === "due" ? C.ink : C.faint}` }} />;
}

/** Check-in pop-up in the note's style. */
function Prompt({ habit, onAnswer, onLater }: { habit: Habit; onAnswer: (v: string) => void; onLater: () => void }) {
  const [v, setV] = useState("");
  const btn = "flex-1 rounded-sm py-2 text-sm hover:bg-black/5";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 p-4">
      <div className="w-full max-w-xs rounded-sm p-4 shadow-xl" style={{ background: C.body, border: `1px solid ${C.bar}` }}>
        <p className="text-xs" style={{ color: C.faint }}>{habit.time} · goal {goalLabel(habit)}</p>
        <p className="mt-1 text-[15px] font-semibold">{habit.question}</p>
        {habit.answerType === "yesno" ? (
          <div className="mt-3 flex gap-2">
            <button onClick={() => onAnswer("Yes")} className={btn} style={{ border: `1px solid ${C.faint}` }}>Yes</button>
            <button onClick={() => onAnswer("No")} className={btn} style={{ border: `1px solid ${C.faint}` }}>No</button>
          </div>
        ) : (
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) onAnswer(v.trim()); }}>
            <input
              autoFocus type={habit.answerType === "number" ? "number" : "text"} value={v} onChange={(e) => setV(e.target.value)}
              className="min-w-0 flex-1 rounded-sm bg-white/60 px-2 py-1.5 text-sm outline-none" style={{ border: `1px solid ${C.faint}` }}
            />
            <button className="rounded-sm px-3 text-sm text-white" style={{ background: C.ink }}>Save</button>
          </form>
        )}
        <button onClick={onLater} className="mt-3 text-xs hover:underline" style={{ color: C.faint }}>Later</button>
      </div>
    </div>
  );
}
