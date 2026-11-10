import { describe, it, expect } from "vitest";
import { dueOccurrence, meetsGoal, goalLabel, todayStatus, type Habit } from "@/lib/habits";

const base: Habit = {
  id: "a", question: "Pages?", time: "08:00", days: [0, 1, 2, 3, 4, 5, 6],
  answerType: "number", createdAt: 0, active: true,
};

describe("dueOccurrence", () => {
  it("is not due before 8:00", () => {
    expect(dueOccurrence(base, new Date(2026, 10, 10, 7, 59), [])).toBeNull();
  });
  it("is due at 8:00", () => {
    expect(dueOccurrence(base, new Date(2026, 10, 10, 8, 0), [])).toBe("2026-11-10");
  });
  it("is not asked again once answered that day", () => {
    const e = [{ id: "x", habitId: "a", dueKey: "2026-11-10", answer: "5", done: true, at: 0 }];
    expect(dueOccurrence(base, new Date(2026, 10, 10, 9, 0), e)).toBeNull();
  });
  it("skips days not selected", () => {
    // Nov 10 2026 is a Tuesday (2)
    expect(dueOccurrence({ ...base, days: [1] }, new Date(2026, 10, 10, 9, 0), [])).toBeNull();
  });
});

describe("meetsGoal", () => {
  it("number at least: meets when equal or above", () => {
    const h: Habit = { ...base, goal: { kind: "number", target: 20, direction: "atLeast" } };
    expect(meetsGoal(h, "20")).toBe(true);
    expect(meetsGoal(h, "25")).toBe(true);
    expect(meetsGoal(h, "19")).toBe(false);
  });
  it("number at most: meets when equal or below", () => {
    const h: Habit = { ...base, goal: { kind: "number", target: 3, direction: "atMost" } };
    expect(meetsGoal(h, "0")).toBe(true);
    expect(meetsGoal(h, "3")).toBe(true);
    expect(meetsGoal(h, "4")).toBe(false);
  });
  it("rejects non-numeric answers for number habits", () => {
    const h: Habit = { ...base, goal: { kind: "number", target: 0, direction: "atLeast" } };
    expect(meetsGoal(h, "abc")).toBe(false);
  });
  it("yes/no goal can be No", () => {
    const h: Habit = { ...base, answerType: "yesno", goal: { kind: "yesno", want: false } };
    expect(meetsGoal(h, "No")).toBe(true);
    expect(meetsGoal(h, "Yes")).toBe(false);
  });
  it("habits without a goal keep the old behaviour", () => {
    expect(meetsGoal(base, "1")).toBe(true);
    expect(meetsGoal(base, "0")).toBe(false);
    expect(meetsGoal({ ...base, answerType: "yesno" }, "Yes")).toBe(true);
    expect(goalLabel(base)).toBe("> 0");
  });
});

describe("todayStatus", () => {
  const now = new Date(2026, 10, 10, 9, 0); // Tue 09:00
  const entry = (done: boolean) => [{ id: "x", habitId: "a", dueKey: "2026-11-10", answer: "", done, at: 0 }];
  it("done / missed come from today's answer", () => {
    expect(todayStatus(base, entry(true), now)).toBe("done");
    expect(todayStatus(base, entry(false), now)).toBe("missed");
  });
  it("due once the time has passed, later before it", () => {
    expect(todayStatus(base, [], now)).toBe("due");
    expect(todayStatus({ ...base, time: "21:30" }, [], now)).toBe("later");
  });
  it("off on days that are not scheduled", () => {
    expect(todayStatus({ ...base, days: [1] }, [], now)).toBe("off");
  });
});
