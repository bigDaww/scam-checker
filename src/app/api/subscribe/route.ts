import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Saves an email address for the weekly scam alert.
 * - If SUBSCRIBE_WEBHOOK_URL is set, the address is sent there (Zapier, Make, your email tool, etc.).
 * - Otherwise it is added to data/subscribers.csv (fine on your own server, not on serverless hosting).
 */
export async function POST(req: NextRequest) {
  let email = "";
  try {
    const body = await req.json();
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    // fall through to validation error
  }
  if (!email || email.length > 254 || !emailPattern.test(email)) {
    return NextResponse.json({ error: "Please check your email address and try again." }, { status: 400 });
  }

  const record = { email, signedUpAt: new Date().toISOString(), source: "website" };

  try {
    const webhook = process.env.SUBSCRIBE_WEBHOOK_URL;
    if (webhook) {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(record),
      });
      if (!res.ok) throw new Error(`Webhook returned ${res.status}`);
    } else {
      const dir = path.join(process.cwd(), "data");
      await mkdir(dir, { recursive: true });
      await appendFile(path.join(dir, "subscribers.csv"), `${record.email},${record.signedUpAt}\n`);
    }
  } catch (err) {
    console.error("Subscribe failed:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "Sorry, we couldn't sign you up just now. Please try again later." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
