import { NextRequest, NextResponse } from "next/server";
import { portalLink } from "@/lib/paddle";
import { PLAN_COOKIE } from "@/lib/plan";
import { unseal } from "@/lib/signing";

/** Sends the customer to Paddle's page to cancel or update their card. */
export async function GET(req: NextRequest) {
  const plan = unseal<{ s: string; c: string }>(req.cookies.get(PLAN_COOKIE)?.value);
  const fallback = new URL("/family?manage=unavailable", req.url);
  if (!plan?.s || !plan.c) return NextResponse.redirect(fallback, 303);
  try {
    const link = await portalLink(plan.c, plan.s);
    return NextResponse.redirect(link || fallback, 303);
  } catch (err) {
    console.error("Portal link failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.redirect(fallback, 303);
  }
}
