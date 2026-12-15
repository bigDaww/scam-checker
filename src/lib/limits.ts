import { hmac, seal, unseal } from "./signing";
import { getJSON, setJSON } from "./store";

/**
 * Free-check counting.
 * - A signed cookie counts each visitor's checks for life (no account needed).
 * - A daily cap per internet connection, kept in the store, stops bots running up the count.
 *   It's set high (IP_DAILY_MAX) so care homes and libraries sharing one connection aren't blocked.
 */

export const USAGE_COOKIE = "sc_usage";
export const USAGE_MAX_AGE = 60 * 60 * 24 * 365 * 10;
const IP_DAILY_MAX = Number(process.env.IP_DAILY_MAX || 30);

export function readUsage(cookieValue: string | undefined): number {
  const data = unseal<{ n?: unknown }>(cookieValue);
  return data && Number.isInteger(data.n) && (data.n as number) >= 0 ? (data.n as number) : 0;
}

export function writeUsage(count: number): string {
  return seal({ n: count });
}

export async function ipAllowed(ip: string): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  // The address is hashed, so we never store anyone's real IP address.
  const key = `ip/${day}/${hmac(ip).slice(0, 32)}`;
  const count = (await getJSON<number>(key)) ?? 0;
  if (count >= IP_DAILY_MAX) return false;
  await setJSON(key, count + 1);
  return true;
}
