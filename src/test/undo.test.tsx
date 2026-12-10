import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import type { Entry, Habit } from "@/lib/habits";
import { loadDeleted } from "@/lib/habits";
import { mergeSync, localData } from "@/lib/sync";

const offers: { message: string; undo: () => void }[] = [];
vi.mock("@/lib/undo", () => ({ offerUndo: (message: string, undo: () => void) => offers.push({ message, undo }) }));
const { useCheckins } = await import("@/lib/use-checkins");

const H = (id: string, q: string): Habit => ({
  id, question: q, time: "23:59", days: [0, 1, 2, 3, 4, 5, 6], answerType: "number",
  goal: { kind: "number", target: 5, direction: "atLeast" }, createdAt: 1, updatedAt: 1, active: true,
});
const E = (id: string, habitId: string, at: number): Entry => ({ id, habitId, dueKey: "2026-12-01", answer: "3", done: false, at });
const stored = () => ({
  habits: JSON.parse(localStorage.getItem("habits.v1")!) as Habit[],
  entries: JSON.parse(localStorage.getItem("entries.v1")!) as Entry[],
});

beforeEach(() => {
  offers.length = 0;
  localStorage.clear();
  localStorage.setItem("habits.v1", JSON.stringify([H("a", "Read?"), H("b", "Run?"), H("c", "Water?")]));
  localStorage.setItem("entries.v1", JSON.stringify([E("e1", "b", 10), E("e2", "b", 20), E("e3", "a", 15)]));
});

async function setup() {
  const r = renderHook(() => useCheckins());
  await vi.waitFor(() => expect(r.result.current.ready).toBe(true));
  return r;
}

describe("Undo", () => {
  it("brings a deleted ritual back where it was, with its answers", async () => {
    const r = await setup();
    act(() => r.result.current.deleteHabit("b"));
    expect(r.result.current.habits.map((h) => h.id)).toEqual(["a", "c"]);
    expect(stored().entries.map((e) => e.id)).toEqual(["e3"]);
    expect(offers.at(-1)!.message).toBe("Deleted “Run?”");
    expect(loadDeleted()).toHaveProperty("b");

    act(() => offers.at(-1)!.undo());
    expect(r.result.current.habits.map((h) => h.id)).toEqual(["a", "b", "c"]);
    expect(stored().entries.map((e) => e.id).sort()).toEqual(["e1", "e2", "e3"]);
    expect(loadDeleted()).not.toHaveProperty("b");
    expect(r.result.current.habits[1]!.updatedAt).toBeGreaterThan(1);
  });

  it("an undone deletion survives a sync with a device that saw the deletion", async () => {
    const r = await setup();
    act(() => r.result.current.deleteHabit("b"));
    const otherDevice = localData(); // got the deletion before the undo
    act(() => offers.at(-1)!.undo());
    const merged = mergeSync(localData(), otherDevice);
    expect(merged.habits.map((h) => h.id)).toEqual(["a", "b", "c"]);
    expect(merged.entries.map((e) => e.id).sort()).toEqual(["e1", "e2", "e3"]);
  });

  it("takes back a logged answer", async () => {
    const r = await setup();
    act(() => r.result.current.addUpdate(H("c", "Water?"), "2026-12-02", "2"));
    const added = stored().entries.find((e) => e.habitId === "c")!;
    expect(added.answer).toBe("2");
    expect(offers.at(-1)!.message).toBe("Saved +2 for “Water?”");
    act(() => offers.at(-1)!.undo());
    expect(stored().entries.some((e) => e.id === added.id)).toBe(false);
    expect(loadDeleted()).toHaveProperty(added.id); // removed on the other device too
  });

  it("taking back a check-in's answer asks it again", async () => {
    localStorage.setItem("habits.v1", JSON.stringify([{ ...H("y", "Meditated?"), answerType: "yesno", goal: { kind: "yesno", want: true }, time: "00:00" }]));
    localStorage.setItem("entries.v1", "[]");
    const r = await setup();
    await vi.waitFor(() => expect(r.result.current.prompt?.id).toBe("y"));
    act(() => r.result.current.answer("Yes"));
    expect(r.result.current.prompt).toBeNull();
    expect(offers.at(-1)!.message).toBe("Saved “Yes” for “Meditated?”");
    act(() => offers.at(-1)!.undo());
    await vi.waitFor(() => expect(r.result.current.prompt?.id).toBe("y"));
  });

  it("puts a removed update back", async () => {
    const r = await setup();
    act(() => r.result.current.removeUpdate("e1"));
    expect(stored().entries.map((e) => e.id)).toEqual(["e2", "e3"]);
    act(() => offers.at(-1)!.undo());
    const back = stored().entries;
    expect(back).toHaveLength(3);
    const restored = back.find((e) => e.habitId === "b" && e.at === 10)!;
    expect(restored.id).not.toBe("e1"); // new id: the removal may already be on the other device
    expect(back.map((e) => e.at)).toEqual([10, 15, 20]);
  });

  it("Undo works only once", async () => {
    const r = await setup();
    act(() => r.result.current.deleteHabit("a"));
    const { undo } = offers.at(-1)!;
    act(() => { undo(); undo(); });
    expect(r.result.current.habits.map((h) => h.id)).toEqual(["a", "b", "c"]);
  });

  it("a restored answer that was deleted before survives the next sync", async () => {
    const r = await setup();
    act(() => r.result.current.removeUpdate("e1")); // removed...
    const otherDevice = localData(); // ...and synced: the other device knows e1 was deleted
    let added = { habits: 0, entries: 0 };
    act(() => { added = r.result.current.restore({ habits: [H("b", "Run?")], entries: [E("e1", "b", 10)] }); });
    expect(added.entries).toBe(1);
    const back = stored().entries.find((e) => e.habitId === "b" && e.at === 10)!;
    expect(back).toBeDefined();
    const merged = mergeSync(localData(), otherDevice);
    expect(merged.entries.some((e) => e.habitId === "b" && e.at === 10)).toBe(true);
  });

  it("restoring answers that were never deleted keeps their ids (no duplicates on the other device)", async () => {
    const r = await setup();
    act(() => { r.result.current.restore({ habits: [H("b", "Run?")], entries: [E("new1", "b", 30)] }); });
    expect(stored().entries.some((e) => e.id === "new1")).toBe(true);
  });
});
