import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Free-check counting.
 * - A signed cookie counts checks per visitor per day (no account needed).
 * - An in-memory counter per IP address stops one person from running up AI costs.
 *   It resets when the server restarts. Use a shared store (e.g. Redis) if you run several servers.
 */

export const USAGE_COOKIE = "sc_usage";
const IP_DAILY_MAX = Number(process.env.IP_DAILY_MAX || 30);

let warned = false;

function secret(): string {
  const s = process.env.COOKIE_SECRET;
  if (s && s.length >= 16) return s;
  if (process.env.NODE_ENV === "production" && !warned) {
    warned = true;
    console.warn("COOKIE_SECRET is missing or too short. Set it in your environment.");
  }
  return "dev-only-secret-change-me";
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function readUsage(cookieValue: string | undefined): number {
  if (!cookieValue) return 0;
  const [payload, sig] = cookieValue.split(".");
  if (!payload || !sig) return 0;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return 0;
  try {
    const { d, n } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return d === today() && Number.isInteger(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function writeUsage(count: number): string {
  const payload = Buffer.from(JSON.stringify({ d: today(), n: count })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

const ipCounts = new Map<string, { day: string; n: number }>();

export function ipAllowed(ip: string): boolean {
  const day = today();
  const entry = ipCounts.get(ip);
  if (!entry || entry.day !== day) {
    ipCounts.set(ip, { day, n: 1 });
    if (ipCounts.size > 50_000) ipCounts.clear();
    return true;
  }
  entry.n += 1;
  return entry.n <= IP_DAILY_MAX;
}
