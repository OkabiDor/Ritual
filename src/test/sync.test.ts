import { describe, it, expect, vi } from "vitest";
import { DATA_CHANGED, applyRemote, cleanSyncData, isSyncData, localData, mergeSync, syncUrl, type SyncData } from "@/lib/sync";
import type { Entry, Habit } from "@/lib/habits";

const NOW = 1_800_000_000_000;
const T = (n: number) => NOW - 864e5 + n; // a moment yesterday
const habit = (id: string, extra: Partial<Habit> = {}): Habit => ({
  id, question: id + "?", time: "08:00", days: [1], answerType: "yesno", createdAt: 100, active: true, ...extra,
});
const entry = (id: string, habitId: string, at: number): Entry => ({ id, habitId, dueKey: "2026-12-01", answer: "Yes", done: true, at });
const data = (habits: Habit[], entries: Entry[] = [], deleted: Record<string, number> = {}): SyncData => ({ habits, entries, deleted });
const ids = (d: SyncData) => ({ h: d.habits.map((h) => h.id).sort(), e: d.entries.map((e) => e.id).sort() });

describe("mergeSync", () => {
  it("combines both devices' rituals and answers", () => {
    const phone = data([habit("a")], [entry("e1", "a", 1)]);
    const pc = data([habit("a"), habit("b")], [entry("e2", "b", 2)]);
    expect(ids(mergeSync(phone, pc, NOW))).toEqual({ h: ["a", "b"], e: ["e1", "e2"] });
  });

  it("the newest edit of a ritual wins, whichever side has it", () => {
    const old = data([habit("a", { question: "old", updatedAt: 200 })]);
    const edited = data([habit("a", { question: "new", updatedAt: 300 })]);
    expect(mergeSync(old, edited, NOW).habits[0]!.question).toBe("new");
    expect(mergeSync(edited, old, NOW).habits[0]!.question).toBe("new");
  });

  it("same rituals and answers whichever side merges", () => {
    const a = data([habit("a", { updatedAt: 5 }), habit("c")], [entry("e1", "a", 1)], { b: T(400) });
    const b = data([habit("a", { updatedAt: 5, question: "tie" }), habit("b")], [entry("e2", "b", 2)]);
    const ab = mergeSync(a, b, NOW);
    const ba = mergeSync(b, a, NOW);
    expect(ids(ab)).toEqual(ids(ba));
    expect(ab.habits.find((h) => h.id === "a")).toEqual(ba.habits.find((h) => h.id === "a"));
  });

  it("a deleted ritual is deleted on the other device too, with its answers", () => {
    const pc = data([habit("a"), habit("b")], [entry("e1", "a", 1), entry("e2", "b", 2)]);
    const phone = data([habit("b")], [entry("e2", "b", 2)], { a: T(500) });
    const m = mergeSync(pc, phone, NOW);
    expect(ids(m)).toEqual({ h: ["b"], e: ["e2"] });
    expect(m.deleted).toEqual({ a: T(500) }); // kept, to pass on to other copies
  });

  it("a ritual changed after it was deleted stays (undo, restore)", () => {
    const pc = data([], [], { a: T(500) });
    const phone = data([habit("a", { updatedAt: T(600) })], [entry("e1", "a", 1)]);
    const m = mergeSync(pc, phone, NOW);
    expect(ids(m)).toEqual({ h: ["a"], e: ["e1"] });
    expect(m.deleted).toEqual({});
  });

  it("a removed answer is removed on the other device too", () => {
    const pc = data([habit("a")], [entry("e1", "a", 1), entry("e2", "a", 2)]);
    const phone = data([habit("a")], [entry("e2", "a", 2)], { e1: T(700) });
    expect(ids(mergeSync(pc, phone, NOW)).e).toEqual(["e2"]);
  });

  it("forgets deletions older than a year", () => {
    const m = mergeSync(data([], [], { old: NOW - 400 * 864e5, recent: NOW - 864e5 }), data([]), NOW);
    expect(Object.keys(m.deleted)).toEqual(["recent"]);
  });

  it("syncing again changes nothing", () => {
    const phone = data([habit("a", { updatedAt: 300 })], [entry("e1", "a", 1)], { x: T(50) });
    const pc = data([habit("a"), habit("b")], [entry("e2", "b", 2)], { e9: T(60) });
    const once = mergeSync(phone, pc, NOW);
    expect(mergeSync(once, pc, NOW)).toEqual(once);
    expect(mergeSync(once, once, NOW)).toEqual(once);
  });

  it("keeps the rituals in the order this device shows them", () => {
    const mine = data([habit("a"), habit("b"), habit("c")]);
    const other = data([habit("c"), habit("d"), habit("a")]);
    expect(mergeSync(mine, other, NOW).habits.map((h) => h.id)).toEqual(["a", "b", "c", "d"]);
  });

  it("answers come out in time order", () => {
    const m = mergeSync(data([habit("a")], [entry("late", "a", 9)]), data([habit("a")], [entry("early", "a", 1)]), NOW);
    expect(m.entries.map((e) => e.id)).toEqual(["early", "late"]);
  });
});

describe("syncUrl", () => {
  it("adds the port and path", () => {
    expect(syncUrl("192.168.1.20")).toBe("http://192.168.1.20:48614/sync");
    expect(syncUrl(" 192.168.1.20:5000 ")).toBe("http://192.168.1.20:5000/sync");
    expect(syncUrl("http://10.0.0.2/")).toBe("http://10.0.0.2:48614/sync");
  });
});

describe("isSyncData", () => {
  it("accepts sync data and rejects anything else", () => {
    expect(isSyncData(data([habit("a")], [entry("e", "a", 1)]))).toBe(true);
    expect(isSyncData({ habits: [], entries: [] })).toBe(false);
    expect(isSyncData({ habits: [{ id: 1 }], entries: [], deleted: {} })).toBe(false);
    expect(isSyncData(null)).toBe(false);
  });
});

describe("applyRemote", () => {
  it("saves the merged data and tells the pages", () => {
    localStorage.clear();
    localStorage.setItem("habits.v1", JSON.stringify([habit("a")]));
    localStorage.setItem("entries.v1", JSON.stringify([entry("e1", "a", 1)]));
    const changed = vi.fn();
    window.addEventListener(DATA_CHANGED, changed);
    const merged = applyRemote(data([habit("b")], [entry("e2", "b", 2)], { e1: Date.now() }));
    window.removeEventListener(DATA_CHANGED, changed);
    expect(changed).toHaveBeenCalledOnce();
    expect(ids(localData())).toEqual({ h: ["a", "b"], e: ["e2"] });
    expect(localData()).toEqual(merged);
  });
});

describe("cleanSyncData", () => {
  it("keeps good items and leaves out ones the app can't show", () => {
    const noTime = { ...habit("t"), time: undefined };
    const badTimes = { ...habit("u"), times: ["soon"] };
    const noAt = { ...entry("x", "a", 1), at: undefined };
    const noAnswer = { ...entry("y", "a", 1), answer: 5 };
    const d = cleanSyncData({
      habits: [habit("a"), noTime, badTimes, null, "x"],
      entries: [entry("e", "a", 1), noAt, noAnswer, 7],
      deleted: { ok: 5, bad: "yesterday" },
    })!;
    expect(d.habits.map((h) => h.id)).toEqual(["a"]);
    expect(d.entries.map((e) => e.id)).toEqual(["e"]);
    expect(d.deleted).toEqual({ ok: 5 });
  });

  it("rejects what isn't sync data at all", () => {
    expect(cleanSyncData(null)).toBeNull();
    expect(cleanSyncData({ habits: [], entries: [] })).toBeNull();
    expect(cleanSyncData({ habits: {}, entries: [], deleted: {} })).toBeNull();
    expect(cleanSyncData({ habits: [], entries: [], deleted: [] })).toBeNull();
  });

  it("isSyncData accepts only fully valid data", () => {
    expect(isSyncData({ habits: [{ ...habit("a"), time: undefined }], entries: [], deleted: {} })).toBe(false);
  });
});
