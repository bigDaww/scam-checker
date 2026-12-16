import { getStore } from "@netlify/blobs";

/**
 * Small key-value store for family codes and abuse limits.
 * On Netlify it uses Netlify Blobs (free, built in, nothing to set up).
 * If Blobs is missing, slow or failing, it falls back to memory so checks never hang.
 * Memory resets when the server restarts and isn't shared between servers.
 */

const memory = new Map<string, unknown>();
const TIMEOUT_MS = 1500;
const PAUSE_MS = 5 * 60 * 1000;
let blobsMissing = false;
let pausedUntil = 0;

function blobsUsable() {
  return !blobsMissing && Date.now() >= pausedUntil;
}

function store(consistency: "strong" | "eventual") {
  return getStore({ name: "scam-checker", consistency });
}

/** Gives up on a storage call after TIMEOUT_MS, so a slow store can't make Netlify time out. */
function withTimeout<T>(work: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error(`no reply within ${TIMEOUT_MS}ms`);
      err.name = "BlobsTimeout";
      reject(err);
    }, TIMEOUT_MS);
    Promise.resolve()
      .then(work)
      .then(resolve, reject)
      .finally(() => clearTimeout(timer));
  });
}

function note(action: string, err: unknown) {
  const name = err instanceof Error ? err.name : "unknown";
  const message = err instanceof Error ? err.message : "";
  if (name === "MissingBlobsEnvironmentError") {
    if (!blobsMissing) console.warn("Netlify Blobs isn't available here, so data is kept in memory only.");
    blobsMissing = true;
    return;
  }
  if (name === "BlobsTimeout") {
    // Stop trying for a few minutes so every visitor doesn't wait for the same slow store.
    pausedUntil = Date.now() + PAUSE_MS;
  }
  console.error(`Netlify Blobs ${action} failed (${name}): ${message.slice(0, 200)}`);
}

export async function getJSON<T>(key: string, opts: { strong?: boolean } = {}): Promise<T | null> {
  if (blobsUsable()) {
    // Strong reads see the latest write; some setups don't support them, so fall back to a normal read.
    const modes = opts.strong ? (["strong", "eventual"] as const) : (["eventual"] as const);
    for (const consistency of modes) {
      try {
        return ((await withTimeout(() => store(consistency).get(key, { type: "json" }))) as T | null) ?? null;
      } catch (err) {
        note(`${consistency} read`, err);
        if (!blobsUsable()) break;
      }
    }
  }
  return (memory.get(key) as T | undefined) ?? null;
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  memory.set(key, value);
  if (memory.size > 50_000) memory.clear();
  if (!blobsUsable()) return;
  try {
    await withTimeout(() => store("eventual").setJSON(key, value));
  } catch (err) {
    note("write", err);
  }
}
