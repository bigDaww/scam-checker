import { NextRequest, NextResponse } from "next/server";
import { aiEnabled, checkWithAI } from "@/lib/ai";
import { cautionReasons, runRules, whatToDoByVerdict } from "@/lib/heuristics";
import { ipAllowed, readUsage, USAGE_COOKIE, USAGE_MAX_AGE, writeUsage } from "@/lib/limits";
import { applyPlanStatus, readPlan } from "@/lib/plan";
import { cookieOptions } from "@/lib/signing";
import { freeChecks } from "@/lib/site";
import type { CheckResponse, CheckResult } from "@/lib/types";

const MAX_TEXT = 8000;
const MAX_IMAGE_CHARS = 7_000_000; // about 5 MB of image data
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
type ImageType = (typeof allowedImageTypes)[number];

function json(body: CheckResponse, status = 200) {
  return NextResponse.json(body, { status });
}

function parseImage(dataUrl: unknown): { mediaType: ImageType; base64: string } | null | "invalid" {
  if (dataUrl === undefined || dataUrl === null || dataUrl === "") return null;
  if (typeof dataUrl !== "string" || dataUrl.length > MAX_IMAGE_CHARS) return "invalid";
  const match = /^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match || !allowedImageTypes.includes(match[1] as ImageType)) return "invalid";
  return { mediaType: match[1] as ImageType, base64: match[2] };
}

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  try {
    return await handleCheck(req);
  } catch (err) {
    // Logged so it shows in Netlify's function logs. The visitor still gets a clear message.
    console.error("Check failed:", err instanceof Error ? `${err.name}: ${err.message}` : err);
    return json(
      { error: "Sorry, our checker had a problem. Please try again in a minute. If it keeps happening, email us." },
      500,
    );
  }
}

async function handleCheck(req: NextRequest) {
  let body: { text?: unknown; image?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Sorry, something went wrong. Please try again." }, 400);
  }

  const text = typeof body.text === "string" ? body.text.slice(0, MAX_TEXT) : "";
  const image = parseImage(body.image);
  if (image === "invalid") {
    return json({ error: "We couldn't read that picture. Please try a different screenshot (JPG or PNG)." }, 400);
  }
  if (!text.trim() && !image) {
    return json({ error: "Please paste the message or add a screenshot first." }, 400);
  }

  const plan = await readPlan(req);
  const used = readUsage(req.cookies.get(USAGE_COOKIE)?.value);
  if (!plan.paid) {
    if (used >= freeChecks) {
      const res = json({ limitReached: true, freeChecksLeft: 0 }, 429);
      applyPlanStatus(res, plan);
      return res;
    }
    if (!(await ipAllowed(clientIp(req)))) {
      return json({ error: "Too many checks from this connection today. Please try again tomorrow." }, 429);
    }
  }

  const rules = runRules(text);
  let result: CheckResult = rules.result;

  if (aiEnabled()) {
    const ai = await checkWithAI(text, image || undefined);
    if (ai) {
      result = ai;
      // Safety net: if our rules found warning signs, or the message has a link, number, money or
      // a request to act, never show the AI's "no signs" result.
      const caution = cautionReasons(text);
      if (ai.verdict === "no_signs" && (rules.result.verdict !== "no_signs" || caution.length > 0)) {
        result = {
          ...ai,
          verdict: "suspicious",
          headline: rules.score >= 6 ? "Be careful with this one" : "Check this yourself before you act",
          reasons: [...rules.result.reasons, ...ai.reasons].slice(0, 6),
          whatToDo: whatToDoByVerdict.suspicious,
        };
      }
      if (result.whatToDo.length === 0) result.whatToDo = whatToDoByVerdict[result.verdict];
    } else if (image && !text.trim()) {
      return json(
        { error: "Sorry, we couldn't check the screenshot just now. Please type or paste the message instead." },
        503,
      );
    }
  } else if (image && !text.trim()) {
    return json(
      { error: "Screenshot checking isn't switched on yet. Please type or paste the message words instead." },
      400,
    );
  }

  if (plan.paid) {
    const res = json({ result, plan: "family" });
    applyPlanStatus(res, plan);
    return res;
  }

  const newCount = used + 1;
  const res = json({ result, freeChecksLeft: Math.max(0, freeChecks - newCount) });
  res.cookies.set(USAGE_COOKIE, writeUsage(newCount), cookieOptions(USAGE_MAX_AGE));
  applyPlanStatus(res, plan);
  return res;
}
