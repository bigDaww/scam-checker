import { NextRequest, NextResponse } from "next/server";
import { getSubscription, paddleConfigured, subscriptionActive } from "@/lib/paddle";
import {
  addDevice,
  deviceId,
  FAMILY_MAX_DEVICES,
  getFamily,
  makePlan,
  normaliseCode,
  setDeviceCookie,
  setPlanCookie,
} from "@/lib/plan";
import { ipAllowed } from "@/lib/limits";

/** Unlocks the Family Plan on another device using the family code. */
export async function POST(req: NextRequest) {
  if (!paddleConfigured()) {
    return NextResponse.json({ error: "The Family Plan isn't open yet." }, { status: 503 });
  }

  let code = "";
  try {
    const body = await req.json();
    code = normaliseCode(typeof body.code === "string" ? body.code : "");
  } catch {
    // handled below
  }
  if (!code) {
    return NextResponse.json({ error: "Please check the code. It has 8 letters and numbers, like ABCD-2345." }, { status: 400 });
  }

  // Slows down anyone trying to guess codes.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!(await ipAllowed(`join:${ip}`))) {
    return NextResponse.json({ error: "Too many tries today. Please try again tomorrow." }, { status: 429 });
  }

  const family = await getFamily(code);
  if (!family) {
    return NextResponse.json({ error: "We couldn't find that code. Please check it and try again." }, { status: 404 });
  }

  try {
    const sub = await getSubscription(family.subscriptionId);
    if (!sub || !subscriptionActive(sub.status)) {
      return NextResponse.json({ error: "This Family Plan has ended." }, { status: 403 });
    }
  } catch {
    return NextResponse.json({ error: "Sorry, we couldn't check the code just now. Please try again." }, { status: 503 });
  }

  const device = deviceId(req);
  let record: Awaited<ReturnType<typeof addDevice>>;
  try {
    record = await addDevice(code, device.id);
  } catch (err) {
    console.error("Join storage failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Sorry, we couldn't add this device just now. Please try again." }, { status: 503 });
  }
  if (!record) {
    return NextResponse.json({ error: "We couldn't find that code. Please check it and try again." }, { status: 404 });
  }
  if (record === "full") {
    return NextResponse.json(
      { error: `This Family Plan is already used on ${FAMILY_MAX_DEVICES} devices. Please email us and we'll help.` },
      { status: 403 },
    );
  }

  const res = NextResponse.json({ ok: true, code });
  setPlanCookie(res, makePlan(record.subscriptionId, record.customerId, code));
  if (device.isNew) setDeviceCookie(res, device.id);
  return res;
}
