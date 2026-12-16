import { NextRequest, NextResponse } from "next/server";
import { getTransaction, paddleConfigured } from "@/lib/paddle";
import { addDevice, deviceId, familyCodeFor, makePlan, setDeviceCookie, setPlanCookie } from "@/lib/plan";

/**
 * Called by the Family Plan page right after Paddle checkout completes.
 * We ask Paddle directly whether the transaction is paid, so nobody can unlock the plan by faking a request.
 */
export async function POST(req: NextRequest) {
  if (!paddleConfigured()) {
    return NextResponse.json({ error: "Payments aren't set up yet." }, { status: 503 });
  }

  let transactionId = "";
  try {
    const body = await req.json();
    transactionId = typeof body.transactionId === "string" ? body.transactionId : "";
  } catch {
    // handled below
  }

  let txn;
  try {
    txn = await getTransaction(transactionId);
  } catch (err) {
    console.error("Activate failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ status: "pending" });
  }
  if (!txn) return NextResponse.json({ error: "We couldn't find that payment." }, { status: 400 });

  const priceId = process.env.NEXT_PUBLIC_PADDLE_PRICE_ID;
  const forThisPlan = txn.items.some((i) => (i.price?.id || i.price_id) === priceId);
  if (!forThisPlan) return NextResponse.json({ error: "That payment isn't for the Family Plan." }, { status: 400 });

  // Paddle marks a payment "paid" first, then "completed" and adds the subscription a few seconds later.
  if (!["paid", "completed"].includes(txn.status) || !txn.subscription_id || !txn.customer_id) {
    return NextResponse.json({ status: "pending" });
  }

  let code: string;
  const device = deviceId(req);
  try {
    code = await familyCodeFor(txn.subscription_id, txn.customer_id);
    await addDevice(code, device.id);
  } catch (err) {
    // Storage was slow or failed. "pending" makes the page try again in a few seconds.
    console.error("Activate storage failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ status: "pending" });
  }

  const res = NextResponse.json({ status: "active", code });
  setPlanCookie(res, makePlan(txn.subscription_id, txn.customer_id, code));
  if (device.isNew) setDeviceCookie(res, device.id);
  return res;
}
