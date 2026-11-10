import { describe, it, expect } from "vitest";
import { QUOTES, quoteForDay } from "@/lib/quotes";

describe("quoteForDay", () => {
  it("keeps the same quote all day", () => {
    expect(quoteForDay(new Date(2026, 10, 10, 0, 1))).toBe(quoteForDay(new Date(2026, 10, 10, 23, 59)));
  });
  it("changes to a new quote the next day", () => {
    expect(quoteForDay(new Date(2026, 10, 11, 9))).not.toBe(quoteForDay(new Date(2026, 10, 10, 9)));
  });
  it("goes through every quote before repeating", () => {
    // Start on the first day of a round (rounds are QUOTES.length days long, counted from 1970-01-01).
    const n = QUOTES.length;
    const start = new Date(Math.ceil(Date.UTC(2026, 0, 1) / 86400000 / n) * n * 86400000);
    for (let round = 0; round < 3; round++) {
      const seen = new Set(Array.from({ length: n }, (_, i) =>
        quoteForDay(new Date(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + round * n + i)).text));
      expect(seen.size).toBe(n);
    }
  });
  it("keeps every quote short", () => {
    for (const q of QUOTES) expect(q.text.split(/\s+/).length).toBeLessThanOrEqual(18);
  });
});

describe("quote list", () => {
  it("has at least 100 quotes", () => {
    expect(QUOTES.length).toBeGreaterThanOrEqual(100);
  });
  it("has no duplicates", () => {
    expect(new Set(QUOTES.map((q) => q.text)).size).toBe(QUOTES.length);
  });
  it("includes Naval Ravikant", () => {
    expect(QUOTES.some((q) => q.author === "Naval Ravikant")).toBe(true);
  });
});

describe("quote order is mixed up", () => {
  const days = (count: number) =>
    Array.from({ length: count }, (_, i) => quoteForDay(new Date(2026, 0, 1 + i)));

  it("never shows the same author two days in a row (5 years)", () => {
    const list = days(365 * 5);
    for (let i = 1; i < list.length; i++) expect(list[i]!.author, `day ${i}`).not.toBe(list[i - 1]!.author);
  });
  it("never shows more than 5 Naval quotes in any 30 days (5 years)", () => {
    const naval = days(365 * 5).map((q) => (q.author === "Naval Ravikant" ? 1 : 0));
    let worst = 0;
    for (let i = 0; i + 30 <= naval.length; i++) {
      worst = Math.max(worst, naval.slice(i, i + 30).reduce((a: number, b: number) => a + b, 0));
    }
    expect(worst).toBeLessThanOrEqual(5);
  });
});
