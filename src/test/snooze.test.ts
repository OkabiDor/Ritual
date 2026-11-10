import { describe, it, expect, beforeEach } from "vitest";
import { SNOOZE_MINUTES, checkinTag, isSnoozed, snooze } from "@/lib/snooze";

describe("snooze (remind me later)", () => {
  beforeEach(() => localStorage.clear());

  it("holds the check-in back until the snooze is over", () => {
    const t = new Date(2026, 10, 10, 8, 0).getTime();
    expect(isSnoozed("a", "2026-11-10", t)).toBe(false);
    snooze("a", "2026-11-10", SNOOZE_MINUTES, t);
    expect(isSnoozed("a", "2026-11-10", t + 60000)).toBe(true);
    expect(isSnoozed("a", "2026-11-10", t + SNOOZE_MINUTES * 60000 + 1)).toBe(false);
  });

  it("only affects that habit and day", () => {
    const t = Date.now();
    snooze("a", "2026-11-10", 15, t);
    expect(isSnoozed("b", "2026-11-10", t)).toBe(false);
    expect(isSnoozed("a", "2026-11-11", t)).toBe(false);
  });

  it("gives a new notification id after each snooze, so it notifies again", () => {
    const first = checkinTag("a", "2026-11-10");
    snooze("a", "2026-11-10", 15, 1000);
    const second = checkinTag("a", "2026-11-10");
    snooze("a", "2026-11-10", 15, 2000);
    expect(new Set([first, second, checkinTag("a", "2026-11-10")]).size).toBe(3);
  });
});
