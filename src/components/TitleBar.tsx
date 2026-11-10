import { useEffect, useState, type CSSProperties } from "react";
import { onTopHover, windowAction } from "@/lib/desktop";

const drag = { WebkitAppRegion: "drag" } as CSSProperties;
const noDrag = { WebkitAppRegion: "no-drag" } as CSSProperties;

/**
 * Desktop app only: the window has no frame, like a sticky note. This bar (drag to move,
 * minimize, maximize, close) slides in when the mouse reaches the top edge of the window.
 */
export function TitleBar() {
  const [desktop, setDesktop] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => onTopHover((v) => { setDesktop(true); setShown(v); }, () => setDesktop(true)), []);
  if (!desktop) return null;

  const btn = "flex h-8 w-11 items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground";
  return (
    <div
      aria-hidden={!shown}
      // Only draggable while visible, so the hidden bar never blocks the + / − and clock.
      style={shown ? drag : { ...noDrag, pointerEvents: "none" }}
      className={`fixed inset-x-0 top-0 z-[60] flex h-8 select-none items-center justify-between border-b border-border bg-card/95 backdrop-blur transition-[opacity,transform] duration-150 ${
        shown ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
      }`}
    >
      <span className="px-3 font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Ritual</span>
      <div className="flex" style={noDrag}>
        <button type="button" tabIndex={-1} title="Minimize" aria-label="Minimize" className={btn} onClick={() => windowAction("minimize")}>
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M0 5h10" stroke="currentColor" /></svg>
        </button>
        <button type="button" tabIndex={-1} title="Maximize" aria-label="Maximize" className={btn} onClick={() => windowAction("maximize")}>
          <svg width="10" height="10" viewBox="0 0 10 10"><rect x="0.5" y="0.5" width="9" height="9" fill="none" stroke="currentColor" /></svg>
        </button>
        <button type="button" tabIndex={-1} title="Close (keeps running in the tray)" aria-label="Close"
          className="flex h-8 w-11 items-center justify-center text-muted-foreground hover:bg-destructive hover:text-white"
          onClick={() => windowAction("close")}>
          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M0 0l10 10M10 0L0 10" stroke="currentColor" /></svg>
        </button>
      </div>
    </div>
  );
}
