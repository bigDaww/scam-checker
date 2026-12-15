import { NextRequest, NextResponse } from "next/server";
import { readUsage, USAGE_COOKIE } from "@/lib/limits";
import { applyPlanStatus, readPlan } from "@/lib/plan";
import { freeChecks } from "@/lib/site";

/** Tells the page whether this browser has the Family Plan and how many free checks are left. */
export async function GET(req: NextRequest) {
  const plan = await readPlan(req);
  const used = readUsage(req.cookies.get(USAGE_COOKIE)?.value);
  const res = NextResponse.json({
    paid: plan.paid,
    code: plan.paid ? plan.code : undefined,
    freeChecksLeft: Math.max(0, freeChecks - used),
  });
  res.headers.set("cache-control", "no-store");
  applyPlanStatus(res, plan);
  return res;
}
