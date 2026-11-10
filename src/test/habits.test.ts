import { describe, it, expect } from "vitest";
import { dueOccurrence, type Habit } from "@/lib/habits";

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
