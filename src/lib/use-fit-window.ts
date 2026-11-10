import { type RefObject, useEffect } from "react";
import { fitWindow } from "@/lib/desktop";

/**
 * In the desktop app, sizes the window to this page: the given width, and the height of
 * `ref`'s content (the app caps it to the screen). While a pop-up is open the window is
 * kept at least `dialogHeight` tall so the pop-up fits. Does nothing in a browser.
 */
export function useFitWindow(ref: RefObject<HTMLElement | null>, width: number, dialogOpen = false, dialogHeight = 600) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      const h = Math.ceil(el.getBoundingClientRect().height);
      fitWindow(width, dialogOpen ? Math.max(h, dialogHeight) : h);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref, width, dialogOpen, dialogHeight]);
}
