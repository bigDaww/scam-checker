"use client";

import { useState } from "react";

export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error || "Sorry, something went wrong. Please try again.");
        return;
      }
      setStatus("done");
    } catch {
      setStatus("error");
      setMessage("We couldn't connect. Please check your internet and try again.");
    }
  }

  if (status === "done") {
    return (
      <p className="success" role="status">
        Thank you. You&apos;ll get your first scam alert next week.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <label htmlFor="email">Your email address</label>
      <p className="hint" id="email-hint">
        One short email a week about new scams going round. Unsubscribe any time.
      </p>
      <input
        id="email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-describedby="email-hint"
        required
      />
      {status === "error" && (
        <div className="error" role="alert">
          {message}
        </div>
      )}
      <div className="row">
        <button type="submit" className="btn" disabled={status === "sending"}>
          {status === "sending" ? "Signing you up…" : "Send me scam alerts"}
        </button>
      </div>
    </form>
  );
}
