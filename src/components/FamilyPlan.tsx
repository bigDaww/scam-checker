"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { initializePaddle, type Paddle } from "@paddle/paddle-js";
import { paddleClient, site } from "@/lib/site";

type Status = "loading" | "free" | "paid";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function FamilyPlan() {
  const [status, setStatus] = useState<Status>("loading");
  const [code, setCode] = useState("");
  const [paddle, setPaddle] = useState<Paddle | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const checkoutReady = Boolean(paddleClient.token && paddleClient.priceId);

  const activate = useCallback(async (transactionId: string) => {
    setBusy(true);
    setError("");
    setMessage("Thank you! Setting up your Family Plan… this takes a few seconds.");
    // Paddle can take a few seconds to finish setting up the subscription, so we try for up to a minute.
    for (let i = 0; i < 20; i++) {
      try {
        const res = await fetch("/api/paddle/activate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ transactionId }),
        });
        const data = await res.json();
        if (data.status === "active") {
          setCode(data.code);
          setStatus("paid");
          setMessage("");
          setBusy(false);
          return;
        }
        if (!res.ok) break;
      } catch {
        // try again
      }
      await sleep(3000);
    }
    setBusy(false);
    setMessage("");
    setError(
      `Your payment went through, but we couldn't finish setting up your plan. Please email ${site.supportEmail} and we'll sort it out straight away.`,
    );
  }, []);

  useEffect(() => {
    const manageFailed = new URLSearchParams(window.location.search).get("manage") === "unavailable";
    fetch("/api/plan")
      .then((r) => r.json())
      .then((d) => {
        if (manageFailed) {
          setError(`We couldn't open the plan settings just now. Please try again, or email ${site.supportEmail}.`);
        }
        if (d.paid) {
          setCode(d.code || "");
          setStatus("paid");
        } else {
          setStatus("free");
        }
      })
      .catch(() => setStatus("free"));
  }, []);

  useEffect(() => {
    if (!checkoutReady) return;
    initializePaddle({
      environment: paddleClient.environment,
      token: paddleClient.token,
      eventCallback: (event) => {
        if (String(event.name) === "checkout.completed" && event.data?.transaction_id) {
          void activate(event.data.transaction_id);
        }
      },
    }).then((p) => p && setPaddle(p));
  }, [checkoutReady, activate]);

  function openCheckout() {
    if (!paddle) return;
    setError("");
    paddle.Checkout.open({
      items: [{ priceId: paddleClient.priceId, quantity: 1 }],
      settings: { displayMode: "overlay", theme: "light", variant: "one-page" },
    });
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/family/join", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: joinCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sorry, something went wrong. Please try again.");
        return;
      }
      setCode(data.code);
      setStatus("paid");
    } catch {
      setError("We couldn't connect. Please check your internet and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading") {
    return <p className="hint" role="status">Loading…</p>;
  }

  if (status === "paid") {
    return (
      <section className="card result result-no_signs" aria-labelledby="active-heading">
        <h2 id="active-heading" style={{ marginTop: 0 }}>Your Family Plan is active</h2>
        <p>You can check as many messages as you like on this device.</p>
        <h3>Your family code</h3>
        <p className="price" style={{ letterSpacing: "0.1em" }}>{code}</p>
        <p>
          To use the plan on a family member&apos;s phone or computer, open this website on their device, go to the
          Family Plan page and type in this code. It works on up to 5 devices.
        </p>
        <div className="row">
          <Link className="btn" href="/">Check a message</Link>
          <a className="btn btn-secondary" href="/api/paddle/manage">Manage or cancel my plan</a>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="card" aria-labelledby="plan-heading">
        <h2 id="plan-heading" style={{ marginTop: 0 }}>What you get</h2>
        <p className="price">{site.familyPlanPrice}</p>
        <ul>
          <li>Unlimited checks, for up to 5 family members&apos; devices</li>
          <li>Checks for screenshots, emails, texts and website links</li>
          <li>A weekly email about new scams going round</li>
          <li>Help by email from a real person</li>
          <li>Cancel any time, online, with no phone calls or forms</li>
        </ul>
        {checkoutReady ? (
          <button type="button" className="btn btn-block" onClick={openCheckout} disabled={!paddle || busy}>
            {paddle ? "Start the Family Plan" : "Loading secure checkout…"}
          </button>
        ) : (
          <p className="notice" style={{ margin: 0 }}>
            The Family Plan opens soon. Sign up for the weekly scam alert on the home page and we&apos;ll tell you
            when it&apos;s ready.
          </p>
        )}
        {checkoutReady && (
          <p className="hint" style={{ marginTop: "0.8rem" }}>
            Payments are handled securely by Paddle. We never see your card details.
          </p>
        )}
        {message && <p className="success" role="status" style={{ marginTop: "1rem" }}>{message}</p>}
      </section>

      {checkoutReady && (
        <section className="card" id="join" aria-labelledby="join-heading">
          <h2 id="join-heading" style={{ marginTop: 0 }}>Already have a family code?</h2>
          <form onSubmit={join} noValidate>
            <label htmlFor="family-code">Type your family code</label>
            <p className="hint" id="family-code-hint">
              A family member who has the plan can find it on this page. It looks like ABCD-2345.
            </p>
            <input
              id="family-code"
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              aria-describedby="family-code-hint"
              maxLength={12}
              style={{ textTransform: "uppercase", letterSpacing: "0.1em" }}
            />
            <div className="row">
              <button type="submit" className="btn" disabled={busy}>
                {busy ? "Checking…" : "Use this code"}
              </button>
            </div>
          </form>
        </section>
      )}

      {error && <div className="error" role="alert">{error}</div>}
    </>
  );
}
