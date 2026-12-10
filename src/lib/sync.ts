/**
 * Sync between the desktop app and the Android app over the local Wi-Fi; nothing goes through
 * the internet. The desktop app listens on the network (only once it's turned on there, with a
 * pairing code). The phone sends all its data; the desktop merges it with its own, saves, and
 * sends the merged data back, which the phone saves too. Both then have the same rituals.
 *
 * Merge rules (mergeSync): the newest version of each ritual wins (updatedAt); answers are
 * matched by id; a deletion wins over anything older than it.
 */
import {
  type Deleted, type Entry, type Habit,
  changedAt, isValidEntry, isValidHabit, load, loadDeleted, saveDeleted, saveEntries, saveHabits,
} from "@/lib/habits";
import { androidHttpPost, isAndroid } from "@/lib/android";

export interface SyncData {
  habits: Habit[];
  entries: Entry[];
  deleted: Deleted;
}

/** Deletion records are kept this long, more than enough for both devices to see them. */
const KEEP_DELETED_MS = 365 * 864e5;

/** Merges two devices' data. The same rituals and answers come out whichever side is `a`. */
export function mergeSync(a: SyncData, b: SyncData, now = Date.now()): SyncData {
  const deleted: Deleted = {};
  for (const d of [a.deleted, b.deleted]) {
    for (const [id, at] of Object.entries(d ?? {})) {
      if (typeof at === "number" && at > now - KEEP_DELETED_MS) deleted[id] = Math.max(deleted[id] ?? 0, at);
    }
  }
  const habits = new Map<string, Habit>();
  for (const h of [...a.habits, ...b.habits]) {
    const have = habits.get(h.id);
    // Newest wins; on a tie, the larger JSON, so both sides pick the same one.
    if (!have || changedAt(h) > changedAt(have) || (changedAt(h) === changedAt(have) && JSON.stringify(h) > JSON.stringify(have))) {
      habits.set(h.id, h);
    }
  }
  // A ritual changed after it was deleted (e.g. undone, or restored) stays.
  for (const [id, h] of habits) if ((deleted[id] ?? -1) >= changedAt(h)) habits.delete(id);
  for (const id of habits.keys()) delete deleted[id];

  const entries = new Map<string, Entry>();
  for (const e of [...a.entries, ...b.entries]) {
    if (!entries.has(e.id) && !(e.id in deleted) && habits.has(e.habitId)) entries.set(e.id, e);
  }
  // Keep the order each device sees: rituals as on `a` then new ones; answers by time.
  const order = new Map<string, number>();
  [...a.habits, ...b.habits].forEach((h, i) => { if (!order.has(h.id)) order.set(h.id, i); });
  return {
    habits: [...habits.values()].sort((x, y) => (order.get(x.id) ?? 0) - (order.get(y.id) ?? 0)),
    entries: [...entries.values()].sort((x, y) => x.at - y.at || (x.id < y.id ? -1 : 1)),
    deleted,
  };
}

/** This device's data, as saved. */
export function localData(): SyncData {
  return { ...load(), deleted: loadDeleted() };
}

/** Fired on window after synced data was saved; `detail` is the merged SyncData. */
export const DATA_CHANGED = "ritual:data-changed";

/**
 * What a page should show after a sync: the synced data merged into what it has in memory,
 * which may hold changes not saved yet (an answer just given, widget answers just taken).
 * Those stay; the sync's additions, newer edits and deletions apply on top.
 */
export function mergeIntoState(current: { habits: Habit[]; entries: Entry[] }, synced: SyncData) {
  const m = mergeSync({ habits: current.habits, entries: current.entries, deleted: {} }, synced);
  return { habits: m.habits, entries: m.entries };
}

/** Merges data from the other device into this one's, saves it, and returns the merged data. */
export function applyRemote(remote: SyncData): SyncData {
  const local = localData();
  const merged = mergeSync(local, remote);
  saveHabits(merged.habits);
  saveEntries(merged.entries);
  saveDeleted(merged.deleted);
  window.dispatchEvent(new CustomEvent<SyncData>(DATA_CHANGED, { detail: merged }));
  return merged;
}

/**
 * Data that came over the network, made safe to merge: rituals and answers the app couldn't show
 * (missing a time, an answer, ...) are left out, as when restoring a backup. Null if it isn't
 * sync data at all.
 */
export function cleanSyncData(x: unknown): SyncData | null {
  const d = x as { habits?: unknown; entries?: unknown; deleted?: unknown } | null;
  if (!d || typeof d !== "object" || !Array.isArray(d.habits) || !Array.isArray(d.entries)) return null;
  if (!d.deleted || typeof d.deleted !== "object" || Array.isArray(d.deleted)) return null;
  const deleted: Deleted = {};
  for (const [id, at] of Object.entries(d.deleted as Record<string, unknown>)) {
    if (typeof at === "number" && Number.isFinite(at)) deleted[id] = at;
  }
  return { habits: d.habits.filter(isValidHabit), entries: d.entries.filter(isValidEntry), deleted };
}

/** Whether `x` is sync data with nothing that needs leaving out. */
export function isSyncData(x: unknown): x is SyncData {
  const c = cleanSyncData(x);
  const d = x as SyncData;
  return !!c && c.habits.length === d.habits.length && c.entries.length === d.entries.length
    && Object.keys(c.deleted).length === Object.keys(d.deleted).length;
}

// ---- Desktop: the computer the phone syncs with ------------------------------------------------

export interface SyncServerState {
  enabled: boolean;
  code: string;
  port: number;
  addresses: string[]; // this computer's addresses on the local network
  error?: string; // why it couldn't start listening
}

interface DesktopSync {
  get: () => Promise<SyncServerState>;
  set: (enabled: boolean) => Promise<SyncServerState>;
  newCode: () => Promise<SyncServerState>;
  onState: (cb: (s: SyncServerState) => void) => () => void;
  onRequest: (handler: (data: unknown) => unknown) => () => void;
}

export const desktopSync = (): DesktopSync | undefined =>
  typeof window === "undefined" ? undefined : (window as unknown as { ritualDesktop?: { sync?: DesktopSync } }).ritualDesktop?.sync;

/** Desktop app: answer the phone's sync requests with the merged data. Returns an unsubscribe. */
export function serveDesktopSync(): () => void {
  const s = desktopSync();
  if (!s) return () => {};
  return s.onRequest((data) => {
    const clean = cleanSyncData(data);
    if (!clean) throw new Error("Bad sync data");
    return applyRemote(clean);
  });
}

// ---- Android: syncing with the computer ---------------------------------------------------------

const SK = "sync.v1";
export const SYNC_PORT = 48614; // must match SYNC_PORT in desktop/main.cjs

export interface PhoneSync {
  host: string; // the computer's address, e.g. 192.168.1.20
  code: string;
  lastSync?: number;
  lastError?: string;
}

export function loadPhoneSync(): PhoneSync | null {
  try {
    const s = JSON.parse(localStorage.getItem(SK) || "null");
    return s && typeof s.host === "string" && typeof s.code === "string" ? (s as PhoneSync) : null;
  } catch {
    return null;
  }
}
export const savePhoneSync = (s: PhoneSync | null) => {
  if (s) localStorage.setItem(SK, JSON.stringify(s));
  else localStorage.removeItem(SK);
  window.dispatchEvent(new Event(SYNC_STATUS));
};
/** Fired on window when the phone's sync settings or status change. */
export const SYNC_STATUS = "ritual:sync-status";

/** "192.168.1.20", "192.168.1.20:48614" or "http://192.168.1.20" → the sync URL. */
export function syncUrl(host: string): string {
  let h = host.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  if (!/:\d+$/.test(h)) h += ":" + SYNC_PORT;
  return `http://${h}/sync`;
}

// The sync in progress, and what it's for (only an identical call shares it).
let running: { key: string; done: Promise<void> } | null = null;

/**
 * Android app: sync with the computer now. Saves the result and the status (lastSync or
 * lastError). A call made while the same sync runs shares it; a different one (new address or
 * code, Connect) waits for it to finish, then runs. Throws with a message to show on failure.
 * `connecting`: first sync with new settings, which are saved only if it works.
 */
export function syncNow(settings = loadPhoneSync(), connecting = false): Promise<void> {
  if (!settings) return Promise.reject(new Error("Not connected to a computer."));
  // Disconnected meanwhile, or connected elsewhere: don't bring the old settings back.
  const stillWanted = () => (connecting ? true : loadPhoneSync()?.host === settings.host);
  const key = `${settings.host.trim()}|${settings.code}|${connecting}`;
  if (running?.key === key) return running.done;
  const before = running?.done.catch(() => {}) ?? Promise.resolve();
  const done = before.then(async () => {
    try {
      const res = await androidHttpPost(syncUrl(settings.host), JSON.stringify({ code: settings.code, data: localData() }));
      let body: { data?: unknown; error?: string } = {};
      try { body = JSON.parse(res.body); } catch { /* not JSON: handled below */ }
      if (res.status === 401) throw new Error("The code doesn't match. Check the code shown on the computer.");
      if (res.status === 429) throw new Error(body.error || "Too many wrong codes. Wait a few minutes, then try again.");
      const data = res.status === 200 ? cleanSyncData(body.data) : null;
      if (!data) throw new Error(body.error || `The computer answered with an error (${res.status}).`);
      if (!stillWanted()) return;
      applyRemote(data);
      savePhoneSync({ host: settings.host.trim(), code: settings.code, lastSync: Date.now() });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!connecting && stillWanted()) savePhoneSync({ ...settings, lastError: msg });
      throw e instanceof Error ? e : new Error(msg);
    } finally {
      if (running?.done === done) running = null;
    }
  });
  running = { key, done };
  return done;
}

let soon: ReturnType<typeof setTimeout> | undefined;

/** Android app, when connected: sync a moment after a change (several changes, one sync). */
export function syncSoon(ms = 2000) {
  if (!isAndroid() || !loadPhoneSync()) return;
  clearTimeout(soon);
  soon = setTimeout(() => { syncNow().catch(() => {}); }, ms);
}
