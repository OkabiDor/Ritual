/**
 * "Remind me later" for check-ins: a snoozed check-in isn't asked or notified again until
 * the snooze is over. Saved in the browser so it holds across both pages and restarts.
 */
import { syncAndroid } from "@/lib/android";

export const SNOOZE_MINUTES = 15;
const KEY = "snoozes.v1";

type Snoozes = Record<string, number>; // "<habitId>|<YYYY-MM-DD>" -> snoozed until (ms)

const id = (habitId: string, dueKey: string) => `${habitId}|${dueKey}`;

function read(): Snoozes {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return s && typeof s === "object" ? s : {};
  } catch {
    return {};
  }
}

/** Snooze this check-in for `minutes`. */
export function snooze(habitId: string, dueKey: string, minutes = SNOOZE_MINUTES, now = Date.now()) {
  const s = read();
  for (const [k, until] of Object.entries(s)) if (until < now - 864e5) delete s[k]; // forget old ones
  s[id(habitId, dueKey)] = now + minutes * 60000;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ }
  syncAndroid(); // so the Android app's own notification waits too
}

/** True while this check-in is snoozed. */
export function isSnoozed(habitId: string, dueKey: string, now = Date.now()) {
  return (read()[id(habitId, dueKey)] ?? 0) > now;
}

/**
 * Notification id for this check-in (with its time, for rituals asked several times a day):
 * changes after each snooze, so it notifies again.
 */
export function checkinTag(habitId: string, dueKey: string, time = "") {
  return `${id(habitId, dueKey)}${time ? "@" + time : ""}|${read()[id(habitId, dueKey)] ?? 0}`;
}
