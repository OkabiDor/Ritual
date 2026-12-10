import { syncAndroid } from "@/lib/android";

export type AnswerType = "yesno" | "number" | "text";

/** One-letter weekday labels, Sunday first (0=Sun..6=Sat). */
export const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

export type Goal =
  | { kind: "number"; target: number; direction: "atLeast" | "atMost" }
  | { kind: "yesno"; want: boolean };

export interface Habit {
  id: string;
  question: string;
  time: string; // "HH:MM" 24h; the first of `times` when there are several
  times?: string[]; // all check-in times of the day, sorted; missing = just `time`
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

/** A ritual's check-in times, sorted ("HH:MM"). */
export function habitTimes(h: Habit): string[] {
  const t = h.times?.length ? h.times : [h.time];
  return [...new Set(t)].sort();
}

/** `times` as saved on a ritual: sorted and unique, `time` is the first, `times` only if several. */
export function withTimes<T extends Habit>(h: T, times: string[]): T {
  const t = [...new Set(times)].sort();
  const out = { ...h, time: t[0] ?? h.time };
  if (t.length > 1) out.times = t;
  else delete out.times;
  return out;
}

const at = (day: Date, hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  const d = new Date(day);
  d.setHours(h, m, 0, 0);
  return d;
};

/**
 * The check-in due now and not yet answered: its date key and time, or null.
 * With several times a day, only the latest time that has passed is asked (missed earlier ones
 * aren't asked as well). The day's first time counts as answered by any answer that day; a later
 * time by an answer given since it.
 */
export function dueSlot(habit: Habit, now: Date, entries: Entry[]): { key: string; time: string } | null {
  if (!habit.active) return null;
  if (habit.days.length > 0 && !habit.days.includes(now.getDay())) return null;
  const times = habitTimes(habit);
  let i = -1;
  times.forEach((t, j) => { if (at(now, t) <= now) i = j; });
  if (i < 0) return null;
  const slot = at(now, times[i]!);
  // Added after this time had passed: first ask at the next time, not right away.
  if (slot.getTime() < habit.createdAt) return null;
  const key = dateKey(now);
  const mine = entries.filter((e) => e.habitId === habit.id);
  if (mine.some((e) => e.dueKey === key && (i === 0 || e.at >= slot.getTime()))) return null;
  // One-time: done once it was answered on an earlier day.
  if (habit.days.length === 0 && mine.some((e) => e.dueKey !== key)) return null;
  return { key, time: times[i]! };
}

/** Returns the date key of an occurrence that is due now and not yet answered, or null. */
export function dueOccurrence(habit: Habit, now: Date, entries: Entry[]): string | null {
  return dueSlot(habit, now, entries)?.key ?? null;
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

const isStr = (x: unknown): x is string => typeof x === "string";
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

/** Whether `h` is a ritual the app can show (from a backup or the other device). */
export function isValidHabit(h: unknown): h is Habit {
  if (!h || typeof h !== "object") return false;
  const x = h as { [K in keyof Habit]?: unknown };
  return isStr(x.id) && isStr(x.question) && isStr(x.time) && /^\d{1,2}:\d{2}$/.test(x.time)
    && Array.isArray(x.days) && x.days.every((d) => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6)
    && (x.answerType === "yesno" || x.answerType === "number" || x.answerType === "text")
    && (x.times === undefined || (Array.isArray(x.times) && x.times.every((t) => isStr(t) && /^\d{1,2}:\d{2}$/.test(t))))
    && isNum(x.createdAt) && typeof x.active === "boolean";
}

/** Whether `e` is an answer the app can show. */
export function isValidEntry(e: unknown): e is Entry {
  if (!e || typeof e !== "object") return false;
  const x = e as { [K in keyof Entry]?: unknown };
  return isStr(x.id) && isStr(x.habitId) && isStr(x.dueKey) && /^\d{4}-\d{2}-\d{2}$/.test(x.dueKey)
    && isStr(x.answer) && typeof x.done === "boolean" && isNum(x.at);
}
