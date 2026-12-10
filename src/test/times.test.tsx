import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { dueSlot, habitTimes, withTimes, dayResult, type Entry, type Habit } from "@/lib/habits";
import { HabitForm } from "@/components/HabitForm";
import { parseBackup, makeBackup } from "@/lib/backup";
import { checkinTag } from "@/lib/snooze";

// Nov 10 2026 is a Tuesday.
const water: Habit = {
  id: "w", question: "Glasses of water?", time: "10:00", times: ["10:00", "14:00", "18:00"], days: [0, 1, 2, 3, 4, 5, 6],
  answerType: "number", goal: { kind: "number", target: 8, direction: "atLeast" }, createdAt: 0, active: true,
};
const t = (h: number, m = 0) => new Date(2026, 10, 10, h, m);
const ans = (id: string, at: Date, answer = "2"): Entry => ({ id, habitId: "w", dueKey: "2026-11-10", answer, done: false, at: at.getTime() });

describe("several check-in times a day", () => {
  it("asks at each time", () => {
    expect(dueSlot(water, t(9, 59), [])).toBeNull();
    expect(dueSlot(water, t(10), [])).toEqual({ key: "2026-11-10", time: "10:00" });
    const e = [ans("a", t(10, 5))];
    expect(dueSlot(water, t(13, 59), e)).toBeNull();
    expect(dueSlot(water, t(14), e)).toEqual({ key: "2026-11-10", time: "14:00" });
    const e2 = [...e, ans("b", t(14, 2))];
    expect(dueSlot(water, t(17), e2)).toBeNull();
    expect(dueSlot(water, t(18, 30), e2)?.time).toBe("18:00");
    expect(dueSlot(water, t(23), [...e2, ans("c", t(18, 31))])).toBeNull();
  });

  it("a missed time isn't asked on top of the next one", () => {
    // Nothing answered all day: at 18:00 there's one check-in, for 18:00.
    expect(dueSlot(water, t(18, 1), [])).toEqual({ key: "2026-11-10", time: "18:00" });
  });

  it("an answer before the day's first time counts for it, as with one time", () => {
    expect(dueSlot(water, t(10, 30), [ans("early", t(8))])).toBeNull();
    expect(dueSlot(water, t(14, 30), [ans("early", t(8))])?.time).toBe("14:00");
  });

  it("added during the day: only later times are asked", () => {
    const h = { ...water, createdAt: t(12).getTime() };
    expect(dueSlot(h, t(12, 1), [])).toBeNull();
    expect(dueSlot(h, t(14), [])?.time).toBe("14:00");
  });

  it("the day's answers add up toward the goal", () => {
    const e = [ans("a", t(10), "3"), ans("b", t(14), "3"), ans("c", t(18), "2")];
    expect(dayResult(water, e, "2026-11-10")).toMatchObject({ value: "8", done: true });
  });

  it("one-time rituals with several times: asked through their day, then done", () => {
    const once = { ...water, days: [] };
    expect(dueSlot(once, t(14), [ans("a", t(10))])?.time).toBe("14:00");
    const yesterday = { ...ans("y", t(10)), dueKey: "2026-11-09" };
    expect(dueSlot(once, t(14), [yesterday])).toBeNull();
  });

  it("each time notifies separately", () => {
    expect(checkinTag("w", "2026-11-10", "10:00")).not.toBe(checkinTag("w", "2026-11-10", "14:00"));
  });
});

describe("habitTimes / withTimes", () => {
  it("old rituals have just their time", () => {
    expect(habitTimes({ ...water, times: undefined as unknown as string[] })).toEqual(["10:00"]);
  });
  it("sorts, removes duplicates, and keeps time as the first", () => {
    const h = withTimes(water, ["18:00", "07:30", "18:00"]);
    expect(h.times).toEqual(["07:30", "18:00"]);
    expect(h.time).toBe("07:30");
    expect("times" in withTimes(water, ["09:00"])).toBe(false);
  });
});

describe("HabitForm with several times", () => {
  it("adds and removes times", () => {
    const onSubmit = vi.fn();
    render(<HabitForm initial={{ ...water, times: undefined as unknown as string[], time: "10:00" }} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("button", { name: "+ Add time" }));
    expect(screen.getByRole("button", { name: "Time 2 14:00" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "+ Add time" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove time 14:00" }));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));
    const saved = onSubmit.mock.calls[0]![0] as Habit;
    expect(saved.times).toEqual(["10:00", "18:00"]);
    expect(saved.time).toBe("10:00");
  });
  it("shows a ritual's saved times", () => {
    render(<HabitForm initial={water} onSubmit={() => {}} />);
    expect(screen.getAllByRole("button", { name: /^Time \d \d\d:\d\d$/ }).map((b) => b.textContent)).toEqual(["10:00", "14:00", "18:00"]);
  });
});

describe("backups keep the times", () => {
  it("round trip", () => {
    expect(parseBackup(JSON.stringify(makeBackup([water], []))).habits[0]!.times).toEqual(["10:00", "14:00", "18:00"]);
    expect(parseBackup(JSON.stringify(makeBackup([{ ...water, times: ["late"] }], []))).habits).toEqual([]);
  });
});
