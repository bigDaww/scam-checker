import { randomBytes, randomInt } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import { getSubscription, subscriptionActive } from "./paddle";
import { cookieOptions, seal, unseal } from "./signing";
import { getJSON, setJSON } from "./store";

/**
 * Family Plan access.
 * - After paying, the browser gets a signed "plan" cookie holding the Paddle subscription.
 * - The plan also has a short family code. Up to FAMILY_MAX_DEVICES devices can use it.
 * - We re-check with Paddle every few hours, so cancelled plans stop working.
 */

export const PLAN_COOKIE = "sc_plan";
export const DEVICE_COOKIE = "sc_device";
export const FAMILY_MAX_DEVICES = 5;
const RECHECK_MS = 6 * 60 * 60 * 1000;
const GRACE_MS = 3 * 24 * 60 * 60 * 1000;
const PLAN_MAX_AGE = 60 * 60 * 24 * 400;

interface PlanCookie {
  s: string; // Paddle subscription id
  c: string; // Paddle customer id
  k: string; // family code
  t: number; // when we last confirmed it with Paddle
}

interface FamilyRecord {
  subscriptionId: string;
  customerId: string;
  devices: string[];
}

// Letters and numbers that are hard to mix up when reading aloud (no 0/O, 1/I/L).
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function newCode(): string {
  let code = "";
  for (let i = 0; i < 8; i++) code += CODE_CHARS[randomInt(CODE_CHARS.length)];
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

export function normaliseCode(input: string): string {
  const clean = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return clean.length === 8 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : "";
}

export function deviceId(req: NextRequest): { id: string; isNew: boolean } {
  const existing = req.cookies.get(DEVICE_COOKIE)?.value;
  if (existing && /^[A-Za-z0-9_-]{16,64}$/.test(existing)) return { id: existing, isNew: false };
  return { id: randomBytes(16).toString("base64url"), isNew: true };
}

/** Gets the family code for a subscription, creating one the first time. */
export async function familyCodeFor(subscriptionId: string, customerId: string): Promise<string> {
  const existing = await getJSON<string>(`sub/${subscriptionId}`, { critical: true });
  if (existing) return existing;
  let code = newCode();
  while (await getJSON(`family/${code}`, { critical: true })) code = newCode();
  const saved =
    (await setJSON(`family/${code}`, { subscriptionId, customerId, devices: [] } satisfies FamilyRecord, {
      critical: true,
    })) && (await setJSON(`sub/${subscriptionId}`, code, { critical: true }));
  // If storage didn't save it, don't hand out a code that could vanish. The page will try again.
  if (!saved) throw new Error("Family code could not be saved");
  return code;
}

export async function getFamily(code: string): Promise<FamilyRecord | null> {
  return getJSON<FamilyRecord>(`family/${code}`, { critical: true });
}

/** Adds this device to the family. Returns false if the family is already full. */
export async function addDevice(code: string, device: string): Promise<FamilyRecord | "full" | null> {
  const record = await getJSON<FamilyRecord>(`family/${code}`, { critical: true });
  if (!record) return null;
  if (record.devices.includes(device)) return record;
  if (record.devices.length >= FAMILY_MAX_DEVICES) return "full";
  record.devices.push(device);
  if (!(await setJSON(`family/${code}`, record, { critical: true }))) {
    throw new Error("Family device list could not be saved");
  }
  return record;
}

export function setPlanCookie(res: NextResponse, plan: PlanCookie) {
  res.cookies.set(PLAN_COOKIE, seal(plan), cookieOptions(PLAN_MAX_AGE));
}

export function setDeviceCookie(res: NextResponse, id: string) {
  res.cookies.set(DEVICE_COOKIE, id, cookieOptions(PLAN_MAX_AGE));
}

export function makePlan(subscriptionId: string, customerId: string, code: string): PlanCookie {
  return { s: subscriptionId, c: customerId, k: code, t: Date.now() };
}

export interface PlanStatus {
  paid: boolean;
  code?: string;
  /** Updated cookie to send back after re-checking with Paddle. */
  refreshed?: PlanCookie;
  /** True when the plan was cancelled and the cookie should be removed. */
  expired?: boolean;
  plan?: PlanCookie;
}

export async function readPlan(req: NextRequest): Promise<PlanStatus> {
  const plan = unseal<PlanCookie>(req.cookies.get(PLAN_COOKIE)?.value);
  if (!plan?.s || !plan.k) return { paid: false };
  if (Date.now() - plan.t < RECHECK_MS) return { paid: true, code: plan.k, plan };

  try {
    const sub = await getSubscription(plan.s);
    if (sub && subscriptionActive(sub.status)) {
      const refreshed = { ...plan, t: Date.now() };
      return { paid: true, code: plan.k, refreshed, plan: refreshed };
    }
    return { paid: false, expired: true };
  } catch (err) {
    // If Paddle can't be reached, don't lock out a paying family for a short while.
    console.error("Plan re-check failed:", err instanceof Error ? err.message : "unknown");
    if (Date.now() - plan.t < GRACE_MS) return { paid: true, code: plan.k, plan };
    return { paid: false };
  }
}

export function applyPlanStatus(res: NextResponse, status: PlanStatus) {
  if (status.refreshed) setPlanCookie(res, status.refreshed);
  if (status.expired) res.cookies.delete(PLAN_COOKIE);
}
