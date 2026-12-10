import { useEffect, useRef, type Dispatch, type SetStateAction } from "react";
import type { Entry } from "@/lib/habits";
import { quoteForDay } from "@/lib/quotes";

/**
 * Bridge to the Ritual Android app (mobile/), present only when running inside it.
 * Its native plugin keeps a copy of the habits so the home-screen widget can show them and
 * check-in notifications arrive while the app is closed. Yes/No answers tapped on the
 * widget, and snoozes from a notification, wait in a queue until the app takes them.
 */
interface RitualAndroid {
  sync: (data: { habits: string; entries: string; snoozes: string; quotes: Record<string, string> }) => Promise<void>;
  takePending: () => Promise<{ entries: string; snoozes: string; ask?: string }>;
  requestNotifications: () => Promise<{ granted: boolean }>;
  saveFile?: (file: { name: string; mime: string; text: string }) => Promise<{ saved: boolean }>;
  httpPost?: (req: { url: string; body: string }) => Promise<{ status: number; body: string }>;
}

const plugin = (): RitualAndroid | undefined => {
  if (typeof window === "undefined") return undefined;
  const cap = (window as unknown as { Capacitor?: { getPlatform?: () => string; Plugins?: { RitualAndroid?: RitualAndroid } } }).Capacitor;
  return cap?.getPlatform?.() === "android" ? cap.Plugins?.RitualAndroid : undefined;
};

/** True inside the Android app. */
export const isAndroid = () => plugin() !== undefined;

const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

let timer: ReturnType<typeof setTimeout> | undefined;

/** Send the saved habits, entries and snoozes to the app (debounced). No-op elsewhere. */
export function syncAndroid() {
  const p = plugin();
  if (!p) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    // Notification text for the next week: today's quote, as on the desktop.
    const quotes: Record<string, string> = {};
    for (let i = 0; i < 8; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const q = quoteForDay(d);
      quotes[dayKey(d)] = `“${q.text}” — ${q.author}`;
    }
    const get = (k: string, empty: string) => localStorage.getItem(k) ?? empty;
    p.sync({ habits: get("habits.v1", "[]"), entries: get("entries.v1", "[]"), snoozes: get("snoozes.v1", "{}"), quotes })
      .catch(() => {});
  }, 300);
}

/** Adds entries that aren't there yet (by id). */
export function mergeEntries(current: Entry[], incoming: Entry[]): Entry[] {
  const ids = new Set(current.map((e) => e.id));
  const add = incoming.filter((e) => e && typeof e.id === "string" && !ids.has(e.id));
  return add.length ? [...current, ...add] : current;
}

/**
 * Takes what's waiting in the app: the widget's Yes answers, notification snoozes, and the
 * ritual whose widget row was tapped (`ask`). Snoozes are saved right away.
 */
export async function takePending(): Promise<{ entries: Entry[]; ask: string | null }> {
  const none = { entries: [], ask: null };
  const p = plugin();
  if (!p) return none;
  try {
    const r = await p.takePending();
    const snoozes = JSON.parse(r.snoozes || "{}") as Record<string, number>;
    if (Object.keys(snoozes).length) {
      const mine = JSON.parse(localStorage.getItem("snoozes.v1") ?? "{}") as Record<string, number>;
      for (const [k, until] of Object.entries(snoozes)) mine[k] = Math.max(mine[k] ?? 0, until);
      localStorage.setItem("snoozes.v1", JSON.stringify(mine));
    }
    const entries = JSON.parse(r.entries || "[]");
    return { entries: Array.isArray(entries) ? (entries as Entry[]) : [], ask: r.ask || null };
  } catch {
    return none;
  }
}

let askedPermission = false;

/**
 * Android app: when the page loads and whenever the app comes back to the front, adds the
 * widget's answers to `entries` and asks the ritual tapped on the widget. Does nothing elsewhere.
 */
export function useAndroidPending(ready: boolean, setEntries: Dispatch<SetStateAction<Entry[]>>, ask: (habitId: string) => void) {
  const askRef = useRef(ask);
  askRef.current = ask;
  useEffect(() => {
    if (!ready || !isAndroid()) return;
    const pull = async () => {
      const r = await takePending();
      if (r.entries.length) setEntries((e) => mergeEntries(e, r.entries));
      if (r.ask) askRef.current(r.ask);
    };
    void pull();
    // Ask for notifications once per launch (Android shows nothing if already allowed).
    if (!askedPermission) { askedPermission = true; void requestAndroidNotifications(); }
    const onShow = () => { if (document.visibilityState === "visible") void pull(); };
    // "resume": the app came back to the front; "ritualpending": a notification or widget
    // row was tapped while the app was open (fired by MainActivity).
    document.addEventListener("visibilitychange", onShow);
    document.addEventListener("resume", pull);
    document.addEventListener("ritualpending", pull);
    return () => {
      document.removeEventListener("visibilitychange", onShow);
      document.removeEventListener("resume", pull);
      document.removeEventListener("ritualpending", pull);
    };
  }, [ready, setEntries]);
}

let asking: Promise<boolean> | null = null;

/** Ask Android for permission to show notifications (Android 13+). Calls made meanwhile share it. */
export function requestAndroidNotifications(): Promise<boolean> {
  asking ??= (async () => {
    try {
      return (await plugin()?.requestNotifications())?.granted ?? false;
    } catch {
      return false;
    } finally {
      asking = null;
    }
  })();
  return asking;
}

/**
 * The Android app always opens at "/" (the add/edit page). Like the desktop app, it should
 * start on the note page, so the first visit of each launch moves there.
 */
export function shouldOpenNoteFirst(): boolean {
  if (!isAndroid()) return false;
  try {
    if (sessionStorage.getItem("ritual.started")) return false;
    sessionStorage.setItem("ritual.started", "1");
  } catch {
    return false;
  }
  return true;
}

/**
 * Saves a file through Android's "Save to" screen, where the user picks the folder (Downloads,
 * Google Drive...). Resolves false if they cancel, or if this app version can't save files.
 */
export async function saveFileAndroid(name: string, mime: string, text: string): Promise<boolean> {
  const save = plugin()?.saveFile;
  if (!save) return false;
  try {
    return (await save({ name, mime, text })).saved;
  } catch {
    return false;
  }
}

/**
 * POSTs JSON to the computer on the local network (sync). Done natively: the app's page is
 * https, so it may not call http addresses itself. Throws with a message to show.
 */
export async function androidHttpPost(url: string, body: string): Promise<{ status: number; body: string }> {
  const post = plugin()?.httpPost;
  if (!post) throw new Error("Sync needs the Ritual Android app.");
  try {
    return await post({ url, body });
  } catch (e) {
    const msg = e && typeof e === "object" && "message" in e ? String((e as { message: unknown }).message) : String(e);
    throw new Error(msg || "Couldn't reach the computer.");
  }
}
