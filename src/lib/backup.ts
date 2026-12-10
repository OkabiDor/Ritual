/**
 * Backups: everything (rituals and answers) as one JSON file to keep somewhere safe, read back
 * with restoreBackup; and a CSV of all answers for spreadsheets. Restoring adds what's missing
 * and never deletes, so restoring an old backup can't lose newer answers.
 */
import { type Entry, type Habit, dayResult } from "@/lib/habits";
import { isAndroid, saveFileAndroid } from "@/lib/android";

export const BACKUP_VERSION = 1;

export interface Backup {
  app: "ritual";
  version: number;
  exportedAt: number;
  habits: Habit[];
  entries: Entry[];
}

export function makeBackup(habits: Habit[], entries: Entry[], now = Date.now()): Backup {
  return { app: "ritual", version: BACKUP_VERSION, exportedAt: now, habits, entries };
}

const isStr = (x: unknown): x is string => typeof x === "string";
const isNum = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

function validHabit(h: unknown): h is Habit {
  if (!h || typeof h !== "object") return false;
  const x = h as { [K in keyof Habit]?: unknown };
  return isStr(x.id) && isStr(x.question) && isStr(x.time) && /^\d{1,2}:\d{2}$/.test(x.time)
    && Array.isArray(x.days) && x.days.every((d) => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6)
    && (x.answerType === "yesno" || x.answerType === "number" || x.answerType === "text")
    && (x.times === undefined || (Array.isArray(x.times) && x.times.every((t) => isStr(t) && /^\d{1,2}:\d{2}$/.test(t))))
    && isNum(x.createdAt) && typeof x.active === "boolean";
}

function validEntry(e: unknown): e is Entry {
  if (!e || typeof e !== "object") return false;
  const x = e as { [K in keyof Entry]?: unknown };
  return isStr(x.id) && isStr(x.habitId) && isStr(x.dueKey) && /^\d{4}-\d{2}-\d{2}$/.test(x.dueKey)
    && isStr(x.answer) && typeof x.done === "boolean" && isNum(x.at);
}

/** Reads a backup file's text. Throws an Error with a message to show if it isn't one. */
export function parseBackup(text: string): { habits: Habit[]; entries: Entry[] } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't a Ritual backup (it isn't JSON).");
  }
  const d = data as Partial<Backup> | null;
  if (!d || typeof d !== "object" || d.app !== "ritual" || !Array.isArray(d.habits) || !Array.isArray(d.entries)) {
    throw new Error("That file isn't a Ritual backup.");
  }
  if (isNum(d.version) && d.version > BACKUP_VERSION) {
    throw new Error("This backup comes from a newer version of Ritual. Update Ritual, then restore it.");
  }
  const habits = d.habits.filter(validHabit);
  const ids = new Set(habits.map((h) => h.id));
  // Answers for rituals that aren't in the backup would be invisible, so they're left out.
  const entries = d.entries.filter((e): e is Entry => validEntry(e) && ids.has(e.habitId));
  if (habits.length < d.habits.length || entries.length < d.entries.length) {
    console.warn(`Backup: skipped ${d.habits.length - habits.length} rituals and ${d.entries.length - entries.length} answers that weren't readable.`);
  }
  return { habits, entries };
}

/**
 * Adds the backup's rituals and answers that aren't here yet (matched by id). Rituals that are
 * here already keep their current settings.
 */
export function mergeBackup(
  current: { habits: Habit[]; entries: Entry[] },
  incoming: { habits: Habit[]; entries: Entry[] },
) {
  const habitIds = new Set(current.habits.map((h) => h.id));
  const entryIds = new Set(current.entries.map((e) => e.id));
  const newHabits = incoming.habits.filter((h) => !habitIds.has(h.id));
  const newEntries = incoming.entries.filter((e) => !entryIds.has(e.id));
  return {
    habits: newHabits.length ? [...current.habits, ...newHabits] : current.habits,
    entries: newEntries.length ? [...current.entries, ...newEntries] : current.entries,
    added: { habits: newHabits.length, entries: newEntries.length },
  };
}

/** One CSV field. Text a spreadsheet would run as a formula (=, +, -, @) gets a leading '. */
function field(v: string | number, text = false): string {
  let s = String(v);
  if (text && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

const pad = (n: number) => String(n).padStart(2, "0");
const localTime = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/**
 * Every answer as a CSV row, oldest day first: the day it counts for, when it was logged, the
 * ritual, the answer, and whether that day met the goal (as of all the day's answers).
 */
export function toCsv(habits: Habit[], entries: Entry[]): string {
  const byId = new Map(habits.map((h) => [h.id, h]));
  const rows = entries
    .filter((e) => byId.has(e.habitId))
    .sort((a, b) => a.dueKey.localeCompare(b.dueKey) || a.at - b.at);
  const lines = ["Day,Logged at,Ritual,Answer,Day goal met"];
  for (const e of rows) {
    const h = byId.get(e.habitId)!;
    const day = dayResult(h, entries, e.dueKey);
    lines.push([
      field(e.dueKey), field(localTime(e.at)), field(h.question, true),
      field(e.answer, h.answerType === "text"), field(day?.done ? "yes" : "no"),
    ].join(","));
  }
  return lines.join("\r\n") + "\r\n";
}

/** Today as YYYY-MM-DD, for file names. */
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/**
 * Saves a file the user picks where to keep. Browser and desktop app: a download (the desktop
 * app asks where to save it). Android app: the system's "Save to" screen.
 * Resolves false if the user cancelled.
 */
export async function saveFile(name: string, mime: string, text: string): Promise<boolean> {
  if (isAndroid()) return saveFileAndroid(name, mime, text);
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return true;
}
