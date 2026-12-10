import { useEffect, useState } from "react";
import { type Entry, type Habit, dateKey, dueOccurrence, load, meetsGoal, saveEntries, saveHabits } from "@/lib/habits";
import { notifyCheckin } from "@/lib/desktop";
import { useAndroidPending } from "@/lib/android";
import { checkinTag, isSnoozed, snooze } from "@/lib/snooze";
import { mergeBackup } from "@/lib/backup";

export const uid = () => Math.random().toString(36).slice(2, 10);

/**
 * Loads habits/entries from storage, saves every change, and pops up check-ins when they're
 * due. Both pages use it: the note page to answer and update, the add/edit page also to
 * add, change, pause and delete rituals.
 */
export function useCheckins(title = "Ritual") {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);
  const [prompt, setPrompt] = useState<{ habit: Habit; key: string } | null>(null);

  useEffect(() => {
    const d = load();
    setHabits(d.habits);
    setEntries(d.entries);
    setReady(true);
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
      document.title = title;
    };
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, [habits, entries, prompt, ready, title]);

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
    /** "Remind me later": snooze this check-in, then ask again. */
    later: () => { if (prompt) snooze(prompt.habit.id, prompt.key); setPrompt(null); },
    askNow: (habit: Habit) => setPrompt({ habit, key: dateKey(new Date()) }),
    /** Log an update for any day (YYYY-MM-DD). */
    addUpdate: (habit: Habit, day: string, value: string) =>
      setEntries((e) => [...e, { id: uid(), habitId: habit.id, dueKey: day, answer: value, done: meetsGoal(habit, value), at: Date.now() }]),
    removeUpdate: (entryId: string) => setEntries((e) => e.filter((x) => x.id !== entryId)),
    addHabit: (habit: Habit) => setHabits((x) => [...x, habit]),
    /** Replace a habit (same id) with its edited version; its answers stay. */
    updateHabit: (habit: Habit) => setHabits((x) => x.map((y) => (y.id === habit.id ? habit : y))),
    toggleHabit: (id: string) => setHabits((x) => x.map((y) => (y.id === id ? { ...y, active: !y.active } : y))),
    /** Delete a habit and all its answers. */
    deleteHabit: (id: string) => {
      setHabits((x) => x.filter((y) => y.id !== id));
      setEntries((e) => e.filter((y) => y.habitId !== id));
    },
    /** Add a backup's rituals and answers that aren't here yet; returns how many were added. */
    restore: (backup: { habits: Habit[]; entries: Entry[] }) => {
      const r = mergeBackup({ habits, entries }, backup);
      setHabits(r.habits);
      setEntries(r.entries);
      return r.added;
    },
  };
}
