import { syncAndroid } from "@/lib/android";

export type AnswerType = "yesno" | "number" | "text";

export type Goal =
  | { kind: "number"; target: number; direction: "atLeast" | "atMost" }
  | { kind: "yesno"; want: boolean };

export interface Habit {
  id: string;
  question: string;
  time: string; // "HH:MM" 24h
  days: number[]; // 0=Sun..6=Sat; empty = one-time
  answerType: AnswerType;
  goal?: Goal; // missing on habits created before goals existed
  createdAt: number;
  /** Last change (edit, pause/resume, restore), so the newest version wins when devices sync. */
  updatedAt?: number;
  active: boolean;
}

/** Whether an answer meets the habit's goal. Text answers always count. */
export function meetsGoal(habit: Habit, answer: string): boolean {
  const g = habit.goal;
  if (habit.answerType === "number") {
    const n = Number(answer);
    if (!Number.isFinite(n)) return false;
    if (g?.kind !== "number") return n > 0; // legacy behaviour
    return g.direction === "atLeast" ? n >= g.target : n <= g.target;
  }
  if (habit.answerType === "yesno") {
    const want = g?.kind === "yesno" ? g.want : true;
    return (answer === "Yes") === want;
  }
  return answer.trim().length > 0;
}

/** Short human description of the goal, e.g. "≥ 20" or "No". */
export function goalLabel(habit: Habit): string {
  const g = habit.goal;
  if (g?.kind === "number") return `${g.direction === "atLeast" ? "≥" : "≤"} ${g.target}`;
  if (g?.kind === "yesno") return g.want ? "Yes" : "No";
  if (habit.answerType === "number") return "> 0";
  if (habit.answerType === "yesno") return "Yes";
  return "any answer";
}

export interface Entry {
  id: string;
  habitId: string;
  dueKey: string; // YYYY-MM-DD
  answer: string;
  done: boolean;
  at: number;
}

export const dateKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Returns the date key of an occurrence that is due now and not yet answered, or null. */
export function dueOccurrence(habit: Habit, now: Date, entries: Entry[]): string | null {
  if (!habit.active) return null;
  const [h = 0, m = 0] = habit.time.split(":").map(Number);
  const scheduled = new Date(now);
  scheduled.setHours(h, m, 0, 0);
  if (now < scheduled) return null;
  if (habit.days.length > 0 && !habit.days.includes(now.getDay())) return null;
  // Added after today's time had passed: first ask at the next scheduled time, not right away.
  if (scheduled.getTime() < habit.createdAt) return null;
  const key = dateKey(now);
  if (entries.some((e) => e.habitId === habit.id && e.dueKey === key)) return null;
  if (habit.days.length === 0 && entries.some((e) => e.habitId === habit.id)) return null;
  return key;
}

export interface DayResult {
  value: string; // number habits: the day total; others: the latest answer
  done: boolean; // whether that value meets the goal
  updates: Entry[]; // every update logged for that day, oldest first
}

/**
 * Combines all updates a habit got on one day. Number answers add up
 * (10 pages now + 10 later = 20); Yes/No and text use the latest answer.
 */
export function dayResult(habit: Habit, entries: Entry[], key: string): DayResult | undefined {
  const updates = entries.filter((e) => e.habitId === habit.id && e.dueKey === key).sort((a, b) => a.at - b.at);
  if (updates.length === 0) return undefined;
  let value: string;
  if (habit.answerType === "number") {
    const total = updates.reduce((sum, e) => sum + (Number.isFinite(Number(e.answer)) ? Number(e.answer) : 0), 0);
    value = String(Math.round(total * 1000) / 1000);
  } else {
    value = updates[updates.length - 1]!.answer;
  }
  return { value, done: meetsGoal(habit, value), updates };
}

export function streak(habit: Habit, entries: Entry[], today: Date): number {
  const keys = new Set(entries.filter((e) => e.habitId === habit.id).map((e) => e.dueKey));
  const done = new Set([...keys].filter((k) => dayResult(habit, entries, k)?.done));
  let count = 0;
  const d = new Date(today);
  for (let i = 0; i < 366; i++) {
    const scheduledDay = habit.days.length === 0 || habit.days.includes(d.getDay());
    if (scheduledDay) {
      if (done.has(dateKey(d))) count++;
      else if (i > 0) break;
    }
    d.setDate(d.getDate() - 1);
  }
  return count;
}

export interface WeekDay {
  key: string; // YYYY-MM-DD
  day: number; // 0=Sun..6=Sat
  scheduled: boolean;
  isToday: boolean;
  isFuture: boolean;
  result: DayResult | undefined;
}

/** The current week (Sunday to Saturday) for one habit, plus how many scheduled days were done. */
export function weekProgress(habit: Habit, entries: Entry[], now: Date) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - start.getDay());
  const todayKey = dateKey(now);
  const createdKey = dateKey(new Date(habit.createdAt));
  const mine = entries.filter((e) => e.habitId === habit.id);
  const days: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = dateKey(d);
    const result = dayResult(habit, mine, key);
    const scheduled = habit.days.length === 0
      ? key === (mine[0]?.dueKey ?? createdKey)
      : habit.days.includes(i) && key >= createdKey;
    return { key, day: i, scheduled: scheduled || !!result, isToday: key === todayKey, isFuture: key > todayKey, result };
  });
  return {
    days,
    done: days.filter((d) => d.result?.done).length,
    scheduled: days.filter((d) => d.scheduled).length,
  };
}

const HK = "habits.v1";
const EK = "entries.v1";
const DK = "deleted.v1";
export const load = () => ({
  habits: JSON.parse(localStorage.getItem(HK) || "[]") as Habit[],
  entries: JSON.parse(localStorage.getItem(EK) || "[]") as Entry[],
});
// The Android app copies every change to its widget and notification schedule.
export const saveHabits = (h: Habit[]) => { localStorage.setItem(HK, JSON.stringify(h)); syncAndroid(); };
export const saveEntries = (e: Entry[]) => { localStorage.setItem(EK, JSON.stringify(e)); syncAndroid(); };

/** When a ritual was last changed: its updatedAt, or when it was created. */
export const changedAt = (h: Habit) => h.updatedAt ?? h.createdAt;

/**
 * Ids of deleted rituals and removed answers, with when, so a deletion reaches the other
 * device when they sync instead of the item coming back from there.
 */
export type Deleted = Record<string, number>;

export function loadDeleted(): Deleted {
  try {
    const d = JSON.parse(localStorage.getItem(DK) || "{}");
    return d && typeof d === "object" && !Array.isArray(d) ? (d as Deleted) : {};
  } catch {
    return {};
  }
}
export const saveDeleted = (d: Deleted) => localStorage.setItem(DK, JSON.stringify(d));

/** Records that these ids were deleted now. */
export function markDeleted(ids: string[], now = Date.now()) {
  if (ids.length === 0) return;
  const d = loadDeleted();
  for (const id of ids) d[id] = now;
  saveDeleted(d);
}

/** Forgets that these ids were deleted (they're back, e.g. restored from a backup). */
export function unmarkDeleted(ids: string[]) {
  const d = loadDeleted();
  let changed = false;
  for (const id of ids) if (id in d) { delete d[id]; changed = true; }
  if (changed) saveDeleted(d);
}
