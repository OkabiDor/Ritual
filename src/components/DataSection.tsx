import { useRef, useState } from "react";
import type { Entry, Habit } from "@/lib/habits";
import { makeBackup, parseBackup, saveFile, toCsv, today } from "@/lib/backup";

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/**
 * "Your data": back up everything to a file, export the answers as CSV, and restore a backup.
 * Everything stays on this device, so a backup is what survives a reinstall or a new computer.
 */
export function DataSection({ habits, entries, onRestore }: {
  habits: Habit[];
  entries: Entry[];
  onRestore: (b: { habits: Habit[]; entries: Entry[] }) => { habits: number; entries: number };
}) {
  const [status, setStatus] = useState<{ text: string; error?: boolean } | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const btn = "rounded border border-input px-4 py-2 font-mono text-xs uppercase tracking-wider hover:bg-muted disabled:opacity-50";
  const empty = habits.length === 0;

  const save = async (name: string, mime: string, text: string, what: string) => {
    try {
      const saved = await saveFile(name, mime, text);
      setStatus(saved ? { text: `${what} saved as ${name}.` } : null);
    } catch {
      setStatus({ text: `Couldn't save the ${what.toLowerCase()}.`, error: true });
    }
  };

  const restore = async (f: File) => {
    try {
      const b = parseBackup(await f.text());
      const added = onRestore(b);
      setStatus({
        text: added.habits || added.entries
          ? `Restored ${plural(added.habits, "ritual")} and ${plural(added.entries, "answer")}.`
          : "Everything in that backup is already here.",
      });
    } catch (e) {
      setStatus({ text: e instanceof Error ? e.message : "Couldn't read that file.", error: true });
    }
  };

  return (
    <section className="mt-12 space-y-3" aria-label="Your data">
      <h2 className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">Your data</h2>
      <p className="text-sm text-muted-foreground">
        Your rituals live only on this device. Keep a backup somewhere safe to restore them after a reinstall or on another device.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button" className={btn} disabled={empty}
          onClick={() => save(`ritual-backup-${today()}.json`, "application/json", JSON.stringify(makeBackup(habits, entries), null, 1), "Backup")}
        >Back up</button>
        <button
          type="button" className={btn} disabled={entries.length === 0}
          onClick={() => save(`ritual-answers-${today()}.csv`, "text/csv", toCsv(habits, entries), "Export")}
        >Export CSV</button>
        <button type="button" className={btn} onClick={() => file.current?.click()}>Restore…</button>
        <input
          ref={file} type="file" accept=".json,application/json" className="hidden" aria-label="Backup file"
          onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void restore(f); }}
        />
      </div>
      {status && (
        <p role="status" className={`text-sm ${status.error ? "text-destructive" : "text-primary"}`}>{status.text}</p>
      )}
    </section>
  );
}
