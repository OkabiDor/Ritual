import { useEffect, useRef, useState } from "react";
import { type Entry, type Habit, dateKey, dueOccurrence, load, meetsGoal, saveEntries } from "@/lib/habits";
import { showApp } from "@/lib/desktop";

const uid = () => Math.random().toString(36).slice(2, 10);

/**
 * Loads habits/entries from storage and pops up check-ins when they're due.
 * Used by the note page; the add/edit page keeps its own copy of this logic.
 */
export function useCheckins() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState<{ habit: Habit; key: string } | null>(null);
  const notified = useRef(new Set<string>());

  useEffect(() => {
    const d = load();
    setHabits(d.habits);
    setEntries(d.entries);
    setReady(true);
  }, []);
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
            n.onclick = () => { showApp(); n.close(); };
          }
          document.title = "● " + h.question;
          return;
        }
      }
      document.title = "Ritual";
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

  return {
    habits,
    entries,
    ready,
    prompt: prompt?.habit ?? null,
    answer,
    later: () => setPrompt(null),
    askNow: (habit: Habit) => setPrompt({ habit, key: dateKey(new Date()) }),
    /** Log an update for any day (YYYY-MM-DD). */
    addUpdate: (habit: Habit, day: string, value: string) =>
      setEntries((e) => [...e, { id: uid(), habitId: habit.id, dueKey: day, answer: value, done: meetsGoal(habit, value), at: Date.now() }]),
    removeUpdate: (entryId: string) => setEntries((e) => e.filter((x) => x.id !== entryId)),
  };
}
