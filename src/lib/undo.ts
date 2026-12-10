import { toast } from "sonner";

/** How long the "Undo" stays offered. */
export const UNDO_MS = 8000;

/** Shows a short message with an Undo button that runs `undo` (once). */
export function offerUndo(message: string, undo: () => void) {
  let done = false;
  toast(message, {
    duration: UNDO_MS,
    action: { label: "Undo", onClick: () => { if (!done) { done = true; undo(); } } },
  });
}
