export type AnswerType = "yesno" | "number" | "text";

export interface Habit {
  id: string;
  question: string;
  time: string; // "HH:MM" 24h
  days: number[]; // 0=Sun..6=Sat; empty = one-time
  answerType: AnswerType;
  createdAt: number;
  active: boolean;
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
  if (habit.days.length === 0 && scheduled.getTime() < habit.createdAt) return null;
  const key = dateKey(now);
  if (entries.some((e) => e.habitId === habit.id && e.dueKey === key)) return null;
  if (habit.days.length === 0 && entries.some((e) => e.habitId === habit.id)) return null;
  return key;
}

export function streak(habit: Habit, entries: Entry[], today: Date): number {
  const done = new Set(entries.filter((e) => e.habitId === habit.id && e.done).map((e) => e.dueKey));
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

const HK = "habits.v1";
const EK = "entries.v1";
export const load = () => ({
  habits: JSON.parse(localStorage.getItem(HK) || "[]") as Habit[],
  entries: JSON.parse(localStorage.getItem(EK) || "[]") as Entry[],
});
export const saveHabits = (h: Habit[]) => localStorage.setItem(HK, JSON.stringify(h));
export const saveEntries = (e: Entry[]) => localStorage.setItem(EK, JSON.stringify(e));
