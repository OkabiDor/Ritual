import { quoteForDay } from "@/lib/quotes";
import { isAndroid } from "@/lib/android";

/** Bridge to the Ritual desktop app (desktop/), present only when running inside it. */
interface RitualDesktop {
  show: () => void;
  fit?: (width: number, height: number) => void;
  notify?: (title: string, body: string) => void;
  window?: (action: "minimize" | "maximize" | "close") => void;
  onTopHover?: (cb: (atTop: boolean) => void) => () => void;
}

const bridge = () =>
  typeof window === "undefined" ? undefined : (window as unknown as { ritualDesktop?: RitualDesktop }).ritualDesktop;

/** True inside the desktop app, which keeps running in the tray after its window is closed. */
export const isDesktop = () => bridge() !== undefined;

/** Bring the app to the front, e.g. when a check-in notification is clicked. */
export function showApp() {
  bridge()?.show();
  window.focus();
}

/** Ask the desktop window to resize its content area (in CSS pixels). No-op in a browser. */
export function fitWindow(width: number, height: number) {
  bridge()?.fit?.(width, height);
}

/** Minimize, maximize/restore, or close (hide to the tray) the desktop window. */
export function windowAction(action: "minimize" | "maximize" | "close") {
  bridge()?.window?.(action);
}

/**
 * Desktop app: calls `cb(true)` when the mouse reaches the top edge of the window and
 * `cb(false)` when it leaves the top. `onAvailable` runs once if the app supports it.
 * Returns an unsubscribe function.
 */
export function onTopHover(cb: (atTop: boolean) => void, onAvailable?: () => void): () => void {
  const sub = bridge()?.onTopHover;
  if (!sub) return () => {};
  onAvailable?.();
  return sub(cb);
}

// Check-ins already notified, shared by both pages so switching pages doesn't notify twice.
const notified = new Set<string>();

/**
 * Notify that a check-in is due: its question as the title and today's quote as the text.
 * Once per check-in (`tag`).
 * The desktop app shows it as a Windows notification (no permission needed); a browser
 * uses web notifications once they're allowed. Clicking it brings the app to the front.
 */
export function notifyCheckin(tag: string, question: string) {
  if (notified.has(tag)) return;
  if (isAndroid()) return; // the Android app posts its own notification on time, even when closed
  const quote = quoteForDay(new Date());
  const title = question;
  const body = `“${quote.text}” — ${quote.author}`;
  const desktop = bridge();
  if (desktop?.notify) {
    notified.add(tag);
    desktop.notify(title, body);
    return;
  }
  if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
  notified.add(tag);
  const n = new Notification(title, { body, tag, requireInteraction: true });
  n.onclick = () => { showApp(); n.close(); };
}
