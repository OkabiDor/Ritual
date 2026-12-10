import { useEffect, useState } from "react";
import {
  type Entry, type Habit,
  dateKey, dueSlot, load, markDeleted, meetsGoal, saveEntries, saveHabits, unmarkDeleted,
} from "@/lib/habits";
import { notifyCheckin } from "@/lib/desktop";
import { isAndroid, useAndroidPending } from "@/lib/android";
import { DATA_CHANGED, loadPhoneSync, serveDesktopSync, syncNow, syncSoon } from "@/lib/sync";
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
  // The check-in being asked: its ritual, day, and time (several a day are possible).
  const [prompt, setPrompt] = useState<{ habit: Habit; key: string; time?: string } | null>(null);

  useEffect(() => {
    const d = load();
    setHabits(d.habits);
    setEntries(d.entries);
    setReady(true);
  }, []);
  // Synced data was saved (by either app): show it.
  useEffect(() => {
    const reload = () => { const d = load(); setHabits(d.habits); setEntries(d.entries); };
    window.addEventListener(DATA_CHANGED, reload);
    return () => window.removeEventListener(DATA_CHANGED, reload);
  }, []);
  // Desktop app: answer the phone's sync requests.
  useEffect(() => serveDesktopSync(), []);
  // Android app, when connected to a computer: sync on start, on coming back, and every 5 minutes.
  useEffect(() => {
    if (!ready || !isAndroid()) return;
    if (loadPhoneSync()) syncNow().catch(() => {});
    const onShow = () => { if (document.visibilityState === "visible") syncSoon(1500); };
    document.addEventListener("visibilitychange", onShow);
    document.addEventListener("resume", onShow);
    const t = setInterval(() => { if (loadPhoneSync()) syncNow().catch(() => {}); }, 5 * 60000);
    return () => {
      document.removeEventListener("visibilitychange", onShow);
      document.removeEventListener("resume", onShow);
      clearInterval(t);
    };
  }, [ready]);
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
        const due = dueSlot(h, now, entries);
        if (due && !isSnoozed(h.id, due.key)) {
          setPrompt({ habit: h, key: due.key, time: due.time });
          notifyCheckin(checkinTag(h.id, due.key, due.time), h.question);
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
    syncSoon();
  };

  return {
    habits,
    entries,
    ready,
    prompt: prompt?.habit ?? null,
    /** The time of the check-in being asked ("HH:MM"), if it's a scheduled one. */
    promptTime: prompt?.time,
    answer,
    /** "Remind me later": snooze this check-in, then ask again. */
    later: () => { if (prompt) snooze(prompt.habit.id, prompt.key); setPrompt(null); },
    askNow: (habit: Habit) => setPrompt({ habit, key: dateKey(new Date()) }),
    /** Log an update for any day (YYYY-MM-DD). */
    addUpdate: (habit: Habit, day: string, value: string) => {
      setEntries((e) => [...e, { id: uid(), habitId: habit.id, dueKey: day, answer: value, done: meetsGoal(habit, value), at: Date.now() }]);
      syncSoon();
    },
    removeUpdate: (entryId: string) => {
      markDeleted([entryId]);
      setEntries((e) => e.filter((x) => x.id !== entryId));
      syncSoon();
    },
    addHabit: (habit: Habit) => {
      setHabits((x) => [...x, { ...habit, updatedAt: Date.now() }]);
      syncSoon();
    },
    /** Replace a habit (same id) with its edited version; its answers stay. */
    updateHabit: (habit: Habit) => {
      setHabits((x) => x.map((y) => (y.id === habit.id ? { ...habit, updatedAt: Date.now() } : y)));
      syncSoon();
    },
    toggleHabit: (id: string) => {
      setHabits((x) => x.map((y) => (y.id === id ? { ...y, active: !y.active, updatedAt: Date.now() } : y)));
      syncSoon();
    },
    /** Delete a habit and all its answers. */
    deleteHabit: (id: string) => {
      markDeleted([id]);
      setHabits((x) => x.filter((y) => y.id !== id));
      setEntries((e) => e.filter((y) => y.habitId !== id));
      syncSoon();
    },
    /** Add a backup's rituals and answers that aren't here yet; returns how many were added. */
    restore: (backup: { habits: Habit[]; entries: Entry[] }) => {
      const r = mergeBackup({ habits, entries }, backup);
      // Restored on purpose: they count as changed now, so a sync doesn't delete them again.
      const now = Date.now();
      const added = new Set(r.habits.slice(habits.length).map((h) => h.id));
      unmarkDeleted([...added, ...r.entries.slice(entries.length).map((e) => e.id)]);
      setHabits(r.habits.map((h) => (added.has(h.id) ? { ...h, updatedAt: now } : h)));
      setEntries(r.entries);
      syncSoon();
      return r.added;
    },
  };
}
