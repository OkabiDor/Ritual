// Limits wrong pairing codes per address, for the sync server in main.cjs. An address that gets the
// code wrong `maxFails` times (within `lockMs` of each other) is locked out for `lockMs`. Only that
// address: the code stays the same, so a device guessing on the network can't unpair the real phone.
function createSyncGuard({ maxFails = 5, lockMs = 5 * 60000 } = {}) {
  const seen = new Map(); // address -> { fails, last, until }

  function prune(now) {
    if (seen.size < 1000) return;
    for (const [addr, s] of seen) if (s.until <= now && now - s.last > lockMs) seen.delete(addr);
  }

  return {
    /** Milliseconds this address is still locked out for (0 = not locked). */
    blocked(addr, now = Date.now()) {
      const s = seen.get(addr);
      return s && s.until > now ? s.until - now : 0;
    },
    /** A wrong code from this address. */
    failed(addr, now = Date.now()) {
      prune(now);
      let s = seen.get(addr);
      if (!s || now - s.last > lockMs) s = { fails: 0, last: now, until: 0 };
      s.fails += 1;
      s.last = now;
      if (s.fails >= maxFails) { s.until = now + lockMs; s.fails = 0; }
      seen.set(addr, s);
    },
    /** The right code from this address. */
    succeeded(addr) {
      seen.delete(addr);
    },
  };
}

module.exports = { createSyncGuard };
