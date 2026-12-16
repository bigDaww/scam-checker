import { getStore } from "@netlify/blobs";

/**
 * Small key-value store for family codes and abuse limits.
 * On Netlify it uses Netlify Blobs (free, built in, nothing to set up).
 * If Blobs isn't available or fails, it falls back to memory so checks keep working.
 * Memory resets when the server restarts and isn't shared between servers.
 */

const memory = new Map<string, unknown>();
let blobsUnavailable = false;

function store(consistency: "strong" | "eventual") {
  return getStore({ name: "scam-checker", consistency });
}

function note(action: string, err: unknown) {
  const name = err instanceof Error ? err.name : "unknown";
  const message = err instanceof Error ? err.message : "";
  if (name === "MissingBlobsEnvironmentError") {
    if (!blobsUnavailable) console.warn("Netlify Blobs isn't available here, so data is kept in memory only.");
    blobsUnavailable = true;
    return;
  }
  console.error(`Netlify Blobs ${action} failed (${name}): ${message.slice(0, 200)}`);
}

export async function getJSON<T>(key: string): Promise<T | null> {
  if (!blobsUnavailable) {
    // Strong reads see the latest write. Some setups don't support them, so fall back to a normal read.
    for (const consistency of ["strong", "eventual"] as const) {
      try {
        return ((await store(consistency).get(key, { type: "json" })) as T | null) ?? null;
      } catch (err) {
        note(`${consistency} read`, err);
        if (blobsUnavailable) break;
      }
    }
  }
  return (memory.get(key) as T | undefined) ?? null;
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  memory.set(key, value);
  if (memory.size > 50_000) memory.clear();
  if (blobsUnavailable) return;
  try {
    await store("eventual").setJSON(key, value);
  } catch (err) {
    note("write", err);
  }
}
