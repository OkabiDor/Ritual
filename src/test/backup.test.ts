import { describe, it, expect } from "vitest";
import { makeBackup, mergeBackup, parseBackup, toCsv } from "@/lib/backup";
import type { Entry, Habit } from "@/lib/habits";

const pages: Habit = {
  id: "p", question: "Pages read?", time: "21:00", days: [0, 1, 2, 3, 4, 5, 6], answerType: "number",
  goal: { kind: "number", target: 20, direction: "atLeast" }, createdAt: 1, active: true,
};
const journal: Habit = { id: "j", question: "=Best moment, today?", time: "22:00", days: [], answerType: "text", createdAt: 2, active: true };
const at = (y: number, mo: number, d: number, h: number, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime();
const entries: Entry[] = [
  { id: "e2", habitId: "p", dueKey: "2026-12-02", answer: "25", done: true, at: at(2026, 12, 2, 21) },
  { id: "e1", habitId: "p", dueKey: "2026-12-01", answer: "10", done: false, at: at(2026, 12, 1, 21, 5) },
  { id: "e3", habitId: "p", dueKey: "2026-12-01", answer: "15", done: true, at: at(2026, 12, 1, 23) },
  { id: "e4", habitId: "j", dueKey: "2026-12-01", answer: 'Coffee, "with" a friend\nthen a walk', done: true, at: at(2026, 12, 1, 22) },
];

describe("backup round trip", () => {
  it("a backup reads back to the same rituals and answers", () => {
    const text = JSON.stringify(makeBackup([pages, journal], entries, 99));
    expect(parseBackup(text)).toEqual({ habits: [pages, journal], entries });
  });

  it("rejects files that aren't backups", () => {
    expect(() => parseBackup("not json")).toThrow(/isn't JSON/);
    expect(() => parseBackup('{"habits":[]}')).toThrow(/isn't a Ritual backup/);
    expect(() => parseBackup("[1,2]")).toThrow(/isn't a Ritual backup/);
  });

  it("rejects backups from a newer version", () => {
    const text = JSON.stringify({ ...makeBackup([], []), version: 99 });
    expect(() => parseBackup(text)).toThrow(/newer version/);
  });

  it("skips unreadable rituals, and answers whose ritual isn't in the backup", () => {
    const text = JSON.stringify(makeBackup(
      [pages, { ...journal, time: "late" } as Habit],
      [...entries, { id: "x", habitId: "gone", dueKey: "2026-12-01", answer: "1", done: true, at: 0 }],
    ));
    const r = parseBackup(text);
    expect(r.habits.map((h) => h.id)).toEqual(["p"]);
    expect(r.entries.map((e) => e.id).sort()).toEqual(["e1", "e2", "e3"]);
  });
});

describe("mergeBackup", () => {
  it("adds only what's missing and never deletes", () => {
    const current = { habits: [{ ...pages, question: "Pages (edited)?" }], entries: [entries[0]!] };
    const r = mergeBackup(current, { habits: [pages, journal], entries });
    expect(r.habits.map((h) => h.question)).toEqual(["Pages (edited)?", journal.question]); // current settings win
    expect(r.entries.map((e) => e.id)).toEqual(["e2", "e1", "e3", "e4"]);
    expect(r.added).toEqual({ habits: 1, entries: 3 });
  });

  it("restoring the same backup twice adds nothing", () => {
    const once = mergeBackup({ habits: [], entries: [] }, { habits: [pages], entries });
    const twice = mergeBackup(once, { habits: [pages], entries });
    expect(twice.added).toEqual({ habits: 0, entries: 0 });
    expect(twice.habits).toBe(once.habits);
  });
});

describe("toCsv", () => {
  it("one row per answer, oldest day first, with the day's goal result", () => {
    const lines = toCsv([pages, journal], entries).trimEnd().split("\r\n");
    expect(lines[0]).toBe("Day,Logged at,Ritual,Answer,Day goal met");
    expect(lines[1]).toBe("2026-12-01,2026-12-01 21:05,Pages read?,10,yes"); // 10 + 15 = 25 ≥ 20
    expect(lines[2]).toBe(`2026-12-01,2026-12-01 22:00,'=Best moment, today?,"Coffee, ""with"" a friend\nthen a walk",yes`.replace("'=Best moment, today?", `"'=Best moment, today?"`));
    expect(lines[4]).toBe("2026-12-02,2026-12-02 21:00,Pages read?,25,yes");
  });

  it("keeps negative numbers as numbers", () => {
    const h: Habit = { ...pages, goal: { kind: "number", target: 0, direction: "atMost" } };
    const csv = toCsv([h], [{ id: "n", habitId: "p", dueKey: "2026-12-03", answer: "-2", done: true, at: at(2026, 12, 3, 9) }]);
    expect(csv).toContain(",Pages read?,-2,yes");
  });
});
