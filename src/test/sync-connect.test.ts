import { describe, it, expect, vi, beforeEach } from "vitest";

// Each request to the computer waits until the test answers it.
const calls: { url: string; resolve: (r: { status: number; body: string }) => void }[] = [];
vi.mock("@/lib/android", () => ({
  isAndroid: () => true,
  syncAndroid: () => {},
  androidHttpPost: (url: string) => new Promise((resolve) => calls.push({ url, resolve })),
}));
const { syncNow, loadPhoneSync, savePhoneSync } = await import("@/lib/sync");

const ok = { status: 200, body: JSON.stringify({ data: { habits: [], entries: [], deleted: {} } }) };
const tick = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  calls.length = 0;
  localStorage.clear();
});

describe("syncNow", () => {
  it("Connect while an old sync is still running tries the new address and saves it", async () => {
    savePhoneSync({ host: "10.0.0.1", code: "111111" });
    const background = syncNow();
    await tick();
    expect(calls.map((c) => c.url)).toEqual(["http://10.0.0.1:48614/sync"]);

    savePhoneSync(null); // Disconnect
    const connect = syncNow({ host: "10.0.0.2", code: "222222" }, true);
    calls[0]!.resolve(ok); // the old one finishes
    await background;
    await tick();
    expect(calls.map((c) => c.url)).toEqual(["http://10.0.0.1:48614/sync", "http://10.0.0.2:48614/sync"]);
    calls[1]!.resolve(ok);
    await connect;
    expect(loadPhoneSync()).toMatchObject({ host: "10.0.0.2", code: "222222" });
  });

  it("calls for the same computer while one runs share it", async () => {
    savePhoneSync({ host: "10.0.0.1", code: "111111" });
    const a = syncNow();
    const b = syncNow();
    await tick();
    expect(calls).toHaveLength(1);
    calls[0]!.resolve(ok);
    await Promise.all([a, b]);
    expect(loadPhoneSync()?.lastSync).toBeGreaterThan(0);
  });

  it("a failed Connect saves nothing and says why", async () => {
    const connect = syncNow({ host: "10.0.0.3", code: "000000" }, true);
    await tick();
    calls[0]!.resolve({ status: 401, body: JSON.stringify({ error: "The code doesn't match." }) });
    await expect(connect).rejects.toThrow(/code doesn't match/);
    expect(loadPhoneSync()).toBeNull();
  });
});
