import { describe, it, expect } from "vitest";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { createSyncGuard } = require("../../desktop/sync-guard.cjs") as {
  createSyncGuard: (o?: { maxFails?: number; lockMs?: number }) => {
    blocked: (addr: string, now?: number) => number;
    failed: (addr: string, now?: number) => void;
    succeeded: (addr: string) => void;
  };
};

describe("sync guard (desktop): wrong codes lock out that address, not everyone", () => {
  it("locks an address after 5 wrong codes, for 5 minutes", () => {
    const g = createSyncGuard();
    for (let i = 0; i < 4; i++) g.failed("10.0.0.9", 1000);
    expect(g.blocked("10.0.0.9", 1000)).toBe(0);
    g.failed("10.0.0.9", 1000);
    expect(g.blocked("10.0.0.9", 1000)).toBe(5 * 60000);
    expect(g.blocked("10.0.0.9", 1000 + 5 * 60000)).toBe(0); // over
  });

  it("other addresses (the real phone) aren't affected", () => {
    const g = createSyncGuard();
    for (let i = 0; i < 50; i++) g.failed("10.0.0.9", 1000);
    expect(g.blocked("10.0.0.5", 1000)).toBe(0);
  });

  it("a right code clears the count", () => {
    const g = createSyncGuard();
    for (let i = 0; i < 4; i++) g.failed("10.0.0.5", 1000);
    g.succeeded("10.0.0.5");
    for (let i = 0; i < 4; i++) g.failed("10.0.0.5", 1000);
    expect(g.blocked("10.0.0.5", 1000)).toBe(0);
  });

  it("old wrong tries are forgotten", () => {
    const g = createSyncGuard();
    for (let i = 0; i < 4; i++) g.failed("10.0.0.5", 0);
    g.failed("10.0.0.5", 60 * 60000);
    expect(g.blocked("10.0.0.5", 60 * 60000)).toBe(0);
  });
});
