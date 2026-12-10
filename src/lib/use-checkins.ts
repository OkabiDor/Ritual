import { useEffect, useRef, useState, type SetStateAction } from "react";
import {
  type Entry, type Habit,
  dateKey, dueSlot, load, loadDeleted, markDeleted, meetsGoal, saveEntries, saveHabits, unmarkDeleted,
} from "@/lib/habits";
import { notifyCheckin } from "@/lib/desktop";
import { isAndroid, syncAndroid, useAndroidPending } from "@/lib/android";
import { type SyncData, DATA_CHANGED, loadPhoneSync, mergeIntoState, serveDesktopSync, syncNow, syncSoon } from "@/lib/sync";
import { checkinTag, isSnoozed, snooze } from "@/lib/snooze";
import { mergeBackup } from "@/lib/backup";
import { offerUndo } from "@/lib/undo";

export const uid = () => Math.random().toString(36).slice(2, 10);

/**
 * Loads habits/entries from storage, saves every change, and pops up check-ins when they're
 * due. Both pages use it: the note page to answer and update, the add/edit page also to
 * add, change, pause and delete rituals.
 *
 * Every change is saved at once (changeHabits/changeEntries), not later in an effect, so storage
 * always has what's on screen: a sync arriving a moment after a change merges with it.
 */
export function useCheckins(title = "Ritual") {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [ready, setReady] = useState(false);
  // The check-in being asked: its ritual, day, and time (several a day are possible).
  const [prompt, setPrompt] = useState<{ habit: Habit; key: string; time?: string } | null>(null);
  // The latest data, including changes made since the last render.
  const habitsRef = useRef<Habit[]>([]);
  const entriesRef = useRef<Entry[]>([]);
  const loaded = useRef(false);

  const changeHabits = (next: SetStateAction<Habit[]>) => {
    const value = typeof next === "function" ? next(habitsRef.current) : next;
    if (value === habitsRef.current) return;
    habitsRef.current = value;
    if (loaded.current) saveHabits(value);
    setHabits(value);
  };
  const changeEntries = (next: SetStateAction<Entry[]>) => {
    const value = typeof next === "function" ? next(entriesRef.current) : next;
    if (value === entriesRef.current) return;
    entriesRef.current = value;
    if (loaded.current) saveEntries(value);
    setEntries(value);
  };

  useEffect(() => {
    const d = load();
    habitsRef.current = d.habits;
    entriesRef.current = d.entries;
    loaded.current = true;
    setHabits(d.habits);
    setEntries(d.entries);
    setReady(true);
    // Android app: refresh its copy (widget, notification alarms, the coming week's quotes) on
    // every start, not only after changes. No-op elsewhere.
    syncAndroid();
  }, []);
  // Synced data was saved (by either app): show it, merged into what's here (which storage
  // already has, since changes are saved at once; merging keeps it safe either way).
  useEffect(() => {
    const onSynced = (ev: Event) => {
      const synced = (ev as CustomEvent<SyncData>).detail;
      if (!synced || !loaded.current) return;
      const next = mergeIntoState({ habits: habitsRef.current, entries: entriesRef.current }, synced);
      changeHabits(next.habits);
      changeEntries(next.entries);
    };
    window.addEventListener(DATA_CHANGED, onSynced);
    return () => window.removeEventListener(DATA_CHANGED, onSynced);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
  useAndroidPending(ready, changeEntries, (id) => {
    const h = habits.find((x) => x.id === id);
    if (h) setPrompt({ habit: h, key: dateKey(new Date()) });
  });

  // A scheduled check-in answered elsewhere (its notification, the widget, the other device) or
  // whose ritual is gone: close its pop-up. "Ask now" pop-ups (no time) stay until answered.
  useEffect(() => {
    if (!prompt?.time) return;
    const h = habits.find((x) => x.id === prompt.habit.id);
    const due = h ? dueSlot(h, new Date(), entries) : null;
    if (!due || due.key !== prompt.key || due.time !== prompt.time) setPrompt(null);
  }, [habits, entries, prompt]);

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

  /** Removes an answer: also on the other device when they sync. */
  const removeEntry = (entryId: string) => {
    markDeleted([entryId]);
    changeEntries((e) => e.filter((x) => x.id !== entryId));
    syncSoon();
  };

  /** Saves an answer, with an Undo that takes it back (a due check-in is then asked again). */
  const logAnswer = (habit: Habit, day: string, value: string) => {
    const id = uid();
    changeEntries((e) => [...e, { id, habitId: habit.id, dueKey: day, answer: value, done: meetsGoal(habit, value), at: Date.now() }]);
    syncSoon();
    const what = habit.answerType === "number" ? `+${value}` : `“${value}”`;
    offerUndo(`Saved ${what} for “${habit.question}”`, () => removeEntry(id));
  };

  const answer = (value: string) => {
    if (!prompt) return;
    logAnswer(prompt.habit, prompt.key, value);
    setPrompt(null);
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
    addUpdate: logAnswer,
    /** Remove a logged update, with an Undo that puts it back. */
    removeUpdate: (entryId: string) => {
      const old = entriesRef.current.find((x) => x.id === entryId);
      removeEntry(entryId);
      if (!old) return;
      // Put back under a new id: the removal may already have reached the other device.
      offerUndo("Update removed", () => {
        changeEntries((e) => [...e, { ...old, id: uid() }].sort((a, b) => a.at - b.at));
        syncSoon();
      });
    },
    addHabit: (habit: Habit) => {
      changeHabits((x) => [...x, { ...habit, updatedAt: Date.now() }]);
      syncSoon();
    },
    /** Replace a habit (same id) with its edited version; its answers stay. */
    updateHabit: (habit: Habit) => {
      changeHabits((x) => x.map((y) => (y.id === habit.id ? { ...habit, updatedAt: Date.now() } : y)));
      syncSoon();
    },
    toggleHabit: (id: string) => {
      changeHabits((x) => x.map((y) => (y.id === id ? { ...y, active: !y.active, updatedAt: Date.now() } : y)));
      syncSoon();
    },
    /** Delete a habit and all its answers, with an Undo that brings them back. */
    deleteHabit: (id: string) => {
      const index = habitsRef.current.findIndex((y) => y.id === id);
      const habit = habitsRef.current[index];
      const its = entriesRef.current.filter((y) => y.habitId === id);
      const deletedAt = Date.now();
      markDeleted([id], deletedAt);
      changeHabits((x) => x.filter((y) => y.id !== id));
      changeEntries((e) => e.filter((y) => y.habitId !== id));
      syncSoon();
      if (!habit) return;
      offerUndo(`Deleted “${habit.question}”`, () => {
        // Changed after its deletion (even within the same millisecond), so it stays when the devices sync.
        unmarkDeleted([id]);
        const updatedAt = Math.max(Date.now(), deletedAt + 1);
        changeHabits((x) => {
          if (x.some((y) => y.id === id)) return x;
          const back = [...x];
          back.splice(Math.min(index, back.length), 0, { ...habit, updatedAt });
          return back;
        });
        changeEntries((e) => {
          const have = new Set(e.map((y) => y.id));
          return [...e, ...its.filter((y) => !have.has(y.id))].sort((a, b) => a.at - b.at);
        });
        syncSoon();
      });
    },
    /** Add a backup's rituals and answers that aren't here yet; returns how many were added. */
    restore: (backup: { habits: Habit[]; entries: Entry[] }) => {
      const before = { habits: habitsRef.current, entries: entriesRef.current };
      const r = mergeBackup(before, backup);
      // Restored on purpose, so a sync mustn't delete them again. Rituals count as changed now
      // (newer than their deletion). Answers can't be newer than a deletion, so one that was
      // deleted gets a new id; others keep theirs, so the other device gets no duplicates.
      const now = Date.now();
      const added = new Set(r.habits.slice(before.habits.length).map((h) => h.id));
      const deleted = loadDeleted();
      const newEntries = r.entries.slice(before.entries.length).map((e) => (e.id in deleted ? { ...e, id: uid() } : e));
      unmarkDeleted([...added]);
      changeHabits(r.habits.map((h) => (added.has(h.id) ? { ...h, updatedAt: now } : h)));
      changeEntries([...before.entries, ...newEntries]);
      syncSoon();
      return r.added;
    },
  };
}
