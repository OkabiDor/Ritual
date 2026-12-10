import { useEffect, useState } from "react";
import { isAndroid } from "@/lib/android";
import {
  type PhoneSync, type SyncServerState,
  SYNC_PORT, SYNC_STATUS, desktopSync, loadPhoneSync, savePhoneSync, syncNow,
} from "@/lib/sync";

const heading = "font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground";
const btn = "rounded border border-input px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-muted disabled:opacity-50";
const input = "w-full rounded border border-input bg-card px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-ring";

/**
 * "Sync": keep the desktop app and the Android app in step over the local Wi-Fi.
 * On the computer it's turned on and shows the address and code; on the phone they're entered.
 */
export function SyncSection() {
  const [where, setWhere] = useState<"desktop" | "android" | "web" | null>(null);
  useEffect(() => setWhere(desktopSync() ? "desktop" : isAndroid() ? "android" : "web"), []);
  if (!where) return null;
  return (
    <section className="mt-12 space-y-3" aria-label="Sync">
      <h2 className={heading}>Sync</h2>
      {where === "desktop" && <DesktopSync />}
      {where === "android" && <PhoneSyncPanel />}
      {where === "web" && (
        <p className="text-sm text-muted-foreground">
          The Ritual desktop app and Android app can keep each other up to date over your Wi-Fi.
        </p>
      )}
    </section>
  );
}

function DesktopSync() {
  const [state, setState] = useState<SyncServerState | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const s = desktopSync()!;
    void s.get().then(setState);
    return s.onState(setState);
  }, []);
  if (!state) return null;
  const toggle = async () => { setBusy(true); setState(await desktopSync()!.set(!state.enabled)); setBusy(false); };
  const [first, ...others] = state.addresses;
  return (
    <div className="space-y-3">
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-primary" checked={state.enabled} disabled={busy} onChange={toggle} />
        Let my phone sync with this computer
      </label>
      {state.enabled && !state.error && (
        <div className="space-y-2 rounded border border-border bg-card p-4 text-sm">
          <p>On your phone, open Ritual, tap <b>+</b>, and under <b>Sync</b> enter:</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted-foreground">Address</dt>
            <dd className="font-mono" data-testid="sync-address">
              {first ?? "— (not on a network)"}
              {others.length > 0 && <span className="text-muted-foreground"> (or {others.join(", ")})</span>}
            </dd>
            <dt className="text-muted-foreground">Code</dt>
            <dd className="font-mono text-2xl tracking-[0.2em]" data-testid="sync-code">{state.code}</dd>
          </dl>
          <p className="text-xs text-muted-foreground">
            Both need to be on the same Wi-Fi. If Windows asks whether Ritual may use the network, allow it on private networks.
          </p>
          <button type="button" className={btn} onClick={async () => setState(await desktopSync()!.newCode())}>New code</button>
        </div>
      )}
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
    </div>
  );
}

function ago(ms: number) {
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Date(ms).toLocaleDateString();
}

function PhoneSyncPanel() {
  const [settings, setSettings] = useState<PhoneSync | null>(() => loadPhoneSync());
  const [host, setHost] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const update = () => setSettings(loadPhoneSync());
    window.addEventListener(SYNC_STATUS, update);
    return () => window.removeEventListener(SYNC_STATUS, update);
  }, []);

  const run = async (f: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try { await f(); } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    setBusy(false);
  };

  if (!settings) {
    return (
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!host.trim() || !/^\d{6}$/.test(code.trim())) { setError("Enter the address and the 6-digit code shown on the computer."); return; }
          void run(() => syncNow({ host: host.trim(), code: code.trim() }, true));
        }}
      >
        <p className="text-sm text-muted-foreground">
          Keep this phone and your computer up to date with each other over the Wi-Fi. On the computer, open Ritual, go to the page with +, and turn on <b>Let my phone sync</b>.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Computer address</span>
            <input className={input + " mt-1"} inputMode="decimal" placeholder={`192.168.1.20`} value={host} onChange={(e) => setHost(e.target.value)} aria-label="Computer address" />
          </label>
          <label className="block">
            <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Code</span>
            <input className={input + " mt-1 tracking-[0.2em]"} inputMode="numeric" maxLength={6} placeholder="123456" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} aria-label="Code" />
          </label>
        </div>
        <button className={btn} disabled={busy}>{busy ? "Connecting…" : "Connect"}</button>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <p className="text-xs text-muted-foreground">Port {SYNC_PORT} is used unless you add another (address:port).</p>
      </form>
    );
  }
  return (
    <div className="space-y-3">
      <p className="text-sm" data-testid="sync-status">
        Syncing with <span className="font-mono">{settings.host}</span>
        {settings.lastSync ? ` · last synced ${ago(settings.lastSync)}` : ""}
      </p>
      {settings.lastError && !error && <p role="alert" className="text-sm text-destructive">Last try: {settings.lastError}</p>}
      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn} disabled={busy} onClick={() => void run(() => syncNow())}>{busy ? "Syncing…" : "Sync now"}</button>
        <button type="button" className={btn} disabled={busy} onClick={() => { savePhoneSync(null); setError(""); }}>Disconnect</button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
