/** Bridge to the Ritual desktop app (desktop/), present only when running inside it. */
interface RitualDesktop {
  show: () => void;
  fit?: (width: number, height: number) => void;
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
