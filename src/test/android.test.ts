import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { Entry } from "@/lib/habits";
import { isAndroid, mergeEntries, shouldOpenNoteFirst, syncAndroid, takePending } from "@/lib/android";

const entry = (id: string): Entry => ({ id, habitId: "h", dueKey: "2026-11-13", answer: "Yes", done: true, at: 1 });

type Win = { Capacitor?: unknown };

describe("Android bridge", () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });
  afterEach(() => { delete (window as Win).Capacitor; vi.useRealTimers(); });

  it("does nothing outside the Android app", async () => {
    expect(isAndroid()).toBe(false);
    expect(shouldOpenNoteFirst()).toBe(false);
    expect(await takePending()).toEqual({ entries: [], ask: null });
    expect(() => syncAndroid()).not.toThrow();
  });

  it("adds only entries that aren't there yet", () => {
    const current = [entry("a"), entry("b")];
    expect(mergeEntries(current, [entry("b"), entry("c")]).map((e) => e.id)).toEqual(["a", "b", "c"]);
    expect(mergeEntries(current, [entry("a")])).toBe(current); // unchanged: same array
  });

  describe("inside the Android app", () => {
    const plugin = {
      sync: vi.fn(() => Promise.resolve()),
      takePending: vi.fn(() => Promise.resolve({
        entries: JSON.stringify([entry("w")]),
        snoozes: JSON.stringify({ "h|2026-11-13": 5000 }),
        ask: "h",
      })),
      requestNotifications: vi.fn(() => Promise.resolve({ granted: true })),
    };
    beforeEach(() => {
      (window as Win).Capacitor = { getPlatform: () => "android", Plugins: { RitualAndroid: plugin } };
    });

    it("takes the widget's answers, snoozes and tapped ritual", async () => {
      localStorage.setItem("snoozes.v1", JSON.stringify({ "h|2026-11-13": 9000, "x|2026-11-12": 1 }));
      const r = await takePending();
      expect(r.entries.map((e) => e.id)).toEqual(["w"]);
      expect(r.ask).toBe("h");
      // Keeps the later snooze and the others.
      expect(JSON.parse(localStorage.getItem("snoozes.v1")!)).toEqual({ "h|2026-11-13": 9000, "x|2026-11-12": 1 });
    });

    it("sends the saved data, once per burst of changes", () => {
      vi.useFakeTimers();
      localStorage.setItem("habits.v1", "[1]");
      syncAndroid();
      syncAndroid();
      vi.advanceTimersByTime(500);
      expect(plugin.sync).toHaveBeenCalledTimes(1);
      const arg = (plugin.sync.mock.calls[0] as unknown as [{ habits: string; entries: string; quotes: Record<string, string> }])[0];
      expect(arg.habits).toBe("[1]");
      expect(arg.entries).toBe("[]");
      expect(Object.keys(arg.quotes)).toHaveLength(8);
    });

    it("opens the note page first, once per launch", () => {
      expect(shouldOpenNoteFirst()).toBe(true);
      expect(shouldOpenNoteFirst()).toBe(false);
    });
  });
});
