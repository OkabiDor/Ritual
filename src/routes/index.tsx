import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { type Entry, type Habit, DAYS, streak, dateKey, dayResult, goalLabel, habitTimes, weekProgress } from "@/lib/habits";
import { LogDialog } from "@/components/LogDialog";
import { WeekBar, useNow } from "@/components/WeekBar";
import { DailyQuote } from "@/components/DailyQuote";
import { PromptModal } from "@/components/PromptModal";
import { HabitForm } from "@/components/HabitForm";
import { DataSection } from "@/components/DataSection";
import { SyncSection } from "@/components/SyncSection";
import { isDesktop } from "@/lib/desktop";
import { isAndroid, requestAndroidNotifications, shouldOpenNoteFirst } from "@/lib/android";
import { useCheckins } from "@/lib/use-checkins";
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

const TITLE = "Ritual — scheduled habit check-ins";

function Index() {
  const c = useCheckins(TITLE);
  const { habits, entries, prompt } = c;
  const [perm, setPerm] = useState<string>("default");
  const [logging, setLogging] = useState<{ habit: Habit; day: string } | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (shouldOpenNoteFirst()) { void navigate({ to: "/note", replace: true }); return; }
    // The desktop app sends notifications itself, so it never needs the browser's permission.
    if (isDesktop()) setPerm("granted");
    // Android asks for its own permission (Android 13+); already allowed means nothing to show.
    else if (isAndroid()) void requestAndroidNotifications().then((ok) => setPerm(ok ? "granted" : "denied"));
    else if ("Notification" in window) setPerm(Notification.permission);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

      <HabitForm onSubmit={c.addHabit} />

      <section className="mt-12 space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Your check-ins</h2>
        {habits.length === 0 && <p className="text-muted-foreground italic">Nothing scheduled yet.</p>}
        {habits.map((h) => editing === h.id ? (
          <HabitForm
            key={h.id} initial={h} lockType={entries.some((e) => e.habitId === h.id)}
            onSubmit={(x) => { c.updateHabit(x); setEditing(null); }}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <HabitRow
            key={h.id} habit={h} entries={entries}
            onEdit={() => setEditing(h.id)}
            onToggle={() => c.toggleHabit(h.id)}
            onDelete={() => c.deleteHabit(h.id)}
            onAskNow={() => c.askNow(h)}
            onUpdate={(day) => setLogging({ habit: h, day })}
          />
        ))}
      </section>

      <SyncSection />
      <DataSection habits={habits} entries={entries} onRestore={c.restore} />

      {prompt && <PromptModal habit={prompt} time={c.promptTime} onAnswer={c.answer} onLater={c.later} />}
      {logging && !prompt && (
        <LogDialog
          habit={logging.habit} entries={entries} initialDay={logging.day}
          onAdd={(day, value) => c.addUpdate(logging.habit, day, value)}
          onDelete={c.removeUpdate}
          onClose={() => setLogging(null)}
        />
      )}
    </main>
  );
}

/** Desktop window width for this page (its height follows the content). */
const EDIT_WIDTH = 560;

function HabitRow({ habit, entries, onEdit, onToggle, onDelete, onAskNow, onUpdate }: {
  habit: Habit; entries: Entry[]; onEdit: () => void; onToggle: () => void; onDelete: () => void; onAskNow: () => void; onUpdate: (day: string) => void;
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
            {habitTimes(habit).join(", ")} · {habit.days.length === 0 ? "once" : habit.days.length === 7 ? "every day" : [...habit.days].sort().map((d) => DAYS[d]).join(" ")}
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
        <button onClick={onEdit} className="text-primary underline-offset-4 hover:underline">Edit</button>
        <button onClick={onToggle} className="text-muted-foreground hover:underline">{habit.active ? "Pause" : "Resume"}</button>
        <button onClick={onDelete} className="text-destructive hover:underline">Delete</button>
      </div>
    </article>
  );
}
