import { getStore } from "@netlify/blobs";

/**
 * Small key-value store for family codes and abuse limits.
 * On Netlify it uses Netlify Blobs (free, built in, nothing to set up).
 *
 * Two kinds of data:
 * - Normal (the per-connection counter): short time limit. If Blobs is slow, fall back to memory
 *   so free checks never hang.
 * - Critical (family codes): longer time limit and strong reads, because losing a family code
 *   would lock out a paying family.
 * Memory resets when the server restarts and isn't shared between servers.
 */

const memory = new Map<string, unknown>();
const NORMAL_TIMEOUT_MS = 1500;
const CRITICAL_TIMEOUT_MS = 6000;
const PAUSE_MS = 5 * 60 * 1000;
let blobsMissing = false;
let pausedUntil = 0;

interface Options {
  critical?: boolean;
}

function blobsUsable(critical: boolean) {
  if (blobsMissing) return false;
  return critical || Date.now() >= pausedUntil;
}

function store(consistency: "strong" | "eventual") {
  return getStore({ name: "scam-checker", consistency });
}

/** Gives up on a storage call after a time limit, so slow storage can't make Netlify time out. */
function withTimeout<T>(ms: number, work: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error(`no reply within ${ms}ms`);
      err.name = "BlobsTimeout";
      reject(err);
    }, ms);
    Promise.resolve()
      .then(work)
      .then(resolve, reject)
      .finally(() => clearTimeout(timer));
  });
}

function note(action: string, err: unknown, critical: boolean) {
  const name = err instanceof Error ? err.name : "unknown";
  const message = err instanceof Error ? err.message : "";
  if (name === "MissingBlobsEnvironmentError") {
    if (!blobsMissing) console.warn("Netlify Blobs isn't available here, so data is kept in memory only.");
    blobsMissing = true;
    return;
  }
  // Skip normal storage calls for a few minutes so every visitor doesn't wait on the same slow store.
  if (name === "BlobsTimeout" && !critical) pausedUntil = Date.now() + PAUSE_MS;
  console.error(`Netlify Blobs ${action} failed (${name}): ${message.slice(0, 200)}`);
}

export async function getJSON<T>(key: string, opts: Options = {}): Promise<T | null> {
  const critical = Boolean(opts.critical);
  if (blobsUsable(critical)) {
    const ms = critical ? CRITICAL_TIMEOUT_MS : NORMAL_TIMEOUT_MS;
    // Strong reads see the latest write; some setups don't support them, so fall back to a normal read.
    const modes = critical ? (["strong", "eventual"] as const) : (["eventual"] as const);
    for (const consistency of modes) {
      try {
        return ((await withTimeout(ms, () => store(consistency).get(key, { type: "json" }))) as T | null) ?? null;
      } catch (err) {
        note(`${consistency} read`, err, critical);
        if (!blobsUsable(critical)) break;
      }
    }
  }
  return (memory.get(key) as T | undefined) ?? null;
}

/** Saves a value. Returns false if it could only be kept in memory (critical callers should report that). */
export async function setJSON(key: string, value: unknown, opts: Options = {}): Promise<boolean> {
  const critical = Boolean(opts.critical);
  memory.set(key, value);
  if (memory.size > 50_000) memory.clear();
  if (!blobsUsable(critical)) return blobsMissing;
  try {
    await withTimeout(critical ? CRITICAL_TIMEOUT_MS : NORMAL_TIMEOUT_MS, () => store("eventual").setJSON(key, value));
    return true;
  } catch (err) {
    note("write", err, critical);
    return false;
  }
}
