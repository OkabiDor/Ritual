import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { Entry, Habit } from "@/lib/habits";
import { applyRemote, localData } from "@/lib/sync";

vi.mock("@/lib/undo", () => ({ offerUndo: () => {} }));
const { useCheckins } = await import("@/lib/use-checkins");

const H = (id: string, extra: Partial<Habit> = {}): Habit => ({
  id, question: id + "?", time: "23:59", days: [0, 1, 2, 3, 4, 5, 6], answerType: "number",
  goal: { kind: "number", target: 5, direction: "atLeast" }, createdAt: 1, updatedAt: 1, active: true, ...extra,
});
const E = (id: string, habitId: string, at: number): Entry => ({ id, habitId, dueKey: "2026-12-01", answer: "1", done: false, at });

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("habits.v1", JSON.stringify([H("a"), H("gone")]));
  localStorage.setItem("entries.v1", JSON.stringify([E("e1", "a", 10), E("g1", "gone", 11)]));
});

async function setup() {
  const r = renderHook(() => useCheckins());
  await vi.waitFor(() => expect(r.result.current.ready).toBe(true));
  return r;
}

describe("a sync arriving while a change isn't saved yet", () => {
  it("keeps the change and adds what the sync brought", async () => {
    const r = await setup();
    const remote = { habits: [H("a"), H("b")], entries: [E("e1", "a", 10), E("b1", "b", 12)], deleted: { gone: Date.now() } };
    act(() => {
      // The answer is in React state, but its save hasn't run when the sync result comes in.
      r.result.current.addUpdate(H("a"), "2026-12-01", "4");
      r.result.current.updateHabit(H("a", { question: "Edited?" }));
      applyRemote(remote);
    });
    const state = r.result.current;
    expect(state.habits.map((h) => h.id)).toEqual(["a", "b"]);
    expect(state.habits[0]!.question).toBe("Edited?"); // newer than the synced copy
    expect(state.entries.map((e) => e.habitId).sort()).toEqual(["a", "a", "b"]); // e1, the new answer, b1
    expect(state.entries.some((e) => e.answer === "4")).toBe(true);
    // ... and it's what's saved.
    const saved = localData();
    expect(saved.entries.some((e) => e.answer === "4")).toBe(true);
    expect(saved.habits.map((h) => h.question)).toEqual(["Edited?", "b?"]);
  });

  it("still applies deletions from the other device", async () => {
    const r = await setup();
    act(() => { applyRemote({ habits: [H("a")], entries: [], deleted: { gone: Date.now(), e1: Date.now() } }); });
    expect(r.result.current.habits.map((h) => h.id)).toEqual(["a"]);
    expect(r.result.current.entries).toEqual([]);
  });

  it("widget answers taken in the same moment as a sync are kept", async () => {
    const r = await setup();
    act(() => {
      r.result.current.restore({ habits: [], entries: [E("w1", "a", 20)] }); // stands in for the widget's queued answers
      applyRemote({ habits: [H("a")], entries: [E("e1", "a", 10)], deleted: {} });
    });
    expect(r.result.current.entries.map((e) => e.id).sort()).toEqual(["e1", "g1", "w1"]);
  });
});

describe("on start", () => {
  it("refreshes the Android app's copy even without changes", async () => {
    const android = await import("@/lib/android");
    const spy = vi.spyOn(android, "syncAndroid");
    await setup();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe("the check-in pop-up", () => {
  const yesno = (time: string): Habit => ({ ...H("y"), answerType: "yesno", goal: { kind: "yesno", want: true }, time });

  it("closes when the check-in is answered elsewhere (notification, widget, other device)", async () => {
    localStorage.setItem("habits.v1", JSON.stringify([yesno("00:00")]));
    localStorage.setItem("entries.v1", "[]");
    const r = await setup();
    await vi.waitFor(() => expect(r.result.current.prompt?.id).toBe("y"));
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    act(() => { applyRemote({ habits: [yesno("00:00")], entries: [{ id: "x", habitId: "y", dueKey: today, answer: "Yes", done: true, at: Date.now() }], deleted: {} }); });
    await vi.waitFor(() => expect(r.result.current.prompt).toBeNull());
  });

  it('an "Ask now" pop-up stays open', async () => {
    const r = await setup();
    act(() => r.result.current.askNow(H("a")));
    act(() => { applyRemote({ habits: [H("a")], entries: [], deleted: {} }); });
    expect(r.result.current.prompt?.id).toBe("a");
  });
});
