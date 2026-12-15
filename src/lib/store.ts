import { getStore } from "@netlify/blobs";

/**
 * Small key-value store for family codes and abuse limits.
 * On Netlify it uses Netlify Blobs (free, built in, nothing to set up).
 * Elsewhere, such as on your own computer, it falls back to memory, which resets on restart.
 */

const memory = new Map<string, unknown>();
let useMemory = false;

function blobs() {
  return getStore({ name: "scam-checker", consistency: "strong" });
}

export async function getJSON<T>(key: string): Promise<T | null> {
  if (!useMemory) {
    try {
      return ((await blobs().get(key, { type: "json" })) as T | null) ?? null;
    } catch (err) {
      fallBack(err);
    }
  }
  return (memory.get(key) as T | undefined) ?? null;
}

export async function setJSON(key: string, value: unknown): Promise<void> {
  if (!useMemory) {
    try {
      await blobs().setJSON(key, value);
      return;
    } catch (err) {
      fallBack(err);
    }
  }
  memory.set(key, value);
  if (memory.size > 50_000) memory.clear();
}

function fallBack(err: unknown) {
  const missingEnv = err instanceof Error && err.name === "MissingBlobsEnvironmentError";
  if (missingEnv) {
    useMemory = true;
    console.warn("Netlify Blobs isn't available here, so data is kept in memory only.");
    return;
  }
  throw err;
}
