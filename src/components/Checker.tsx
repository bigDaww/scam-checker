"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { CheckResponse, CheckResult } from "@/lib/types";
import { ShieldIcon } from "./Icons";
import ResultCard from "./ResultCard";

const MAX_SIDE = 1600;

/** Shrinks big phone screenshots so they upload quickly. */
async function prepareImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no canvas");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

export default function Checker({ freeChecks }: { freeChecks: number }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checksLeft, setChecksLeft] = useState<number | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That file isn't a picture. Please choose a screenshot or photo.");
      return;
    }
    try {
      setImage(await prepareImage(file));
      setImageName(file.name);
    } catch {
      setError("We couldn't open that picture. Please try a different one.");
    }
  }

  function removeImage() {
    setImage(null);
    setImageName("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function reset() {
    setResult(null);
    setText("");
    removeImage();
    setError("");
    setTimeout(() => textRef.current?.focus(), 0);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!text.trim() && !image) {
      setError("Please paste the message into the box, or add a screenshot.");
      textRef.current?.focus();
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, image }),
      });
      const data = (await res.json()) as CheckResponse;
      if (data.limitReached) {
        setLimitReached(true);
        return;
      }
      if (!res.ok || !data.result) {
        setError(data.error || "Sorry, something went wrong. Please try again.");
        return;
      }
      setResult(data.result);
      if (typeof data.freeChecksLeft === "number") setChecksLeft(data.freeChecksLeft);
    } catch {
      setError("We couldn't connect. Please check your internet and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (limitReached) {
    return (
      <div className="card" role="status">
        <h2 style={{ marginTop: 0 }}>You&apos;ve used today&apos;s free checks</h2>
        <p>
          You can check {freeChecks} messages a day for free. Your free checks come back tomorrow.
        </p>
        <p>Need help right now? Here are the golden rules:</p>
        <ul>
          <li>Don&apos;t click links or call numbers in a message you&apos;re unsure about.</li>
          <li>Never share codes, passwords or PINs with anyone who contacts you.</li>
          <li>Call the company yourself, using the number on your card, bill or their official website.</li>
        </ul>
        <Link className="btn" href="/family">
          Get unlimited checks with the Family Plan
        </Link>
      </div>
    );
  }

  if (result) {
    return (
      <>
        <ResultCard result={result} onReset={reset} />
        {checksLeft !== null && (
          <p className="hint" role="status">
            You have {checksLeft} free {checksLeft === 1 ? "check" : "checks"} left today.
          </p>
        )}
      </>
    );
  }

  return (
    <form className="card" onSubmit={onSubmit} noValidate aria-busy={loading}>
      <label htmlFor="message">Paste the message here</label>
      <p className="hint" id="message-hint">
        Text messages, emails, WhatsApp or Facebook messages, website links, or what a caller said to you.
      </p>
      <textarea
        id="message"
        ref={textRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-describedby="message-hint"
        placeholder="For example: Your parcel could not be delivered. Pay the £1.45 fee at..."
        maxLength={8000}
      />

      <p className="or">or</p>

      <div className="upload">
        <p className="label" style={{ marginBottom: "0.3rem" }}>Add a screenshot instead</p>
        <p className="hint">A picture of the message from your phone or computer.</p>
        <input id="screenshot" ref={fileRef} type="file" accept="image/*" onChange={onFile} />
        <label htmlFor="screenshot" className="btn btn-secondary" style={{ display: "inline-flex", margin: 0 }}>
          Choose a picture
        </label>
        {image && (
          <div className="preview">
            {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the person's own file */}
            <img src={image} alt={`Your screenshot: ${imageName}`} />
            <div>
              <button type="button" className="btn btn-secondary" onClick={removeImage} style={{ marginTop: "0.6rem" }}>
                Remove picture
              </button>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      <div className="row">
        <button type="submit" className="btn btn-block" disabled={loading}>
          {loading ? "Checking… please wait" : "Check this message"}
        </button>
      </div>
      <p className="hint" aria-live="polite" style={{ marginTop: "0.6rem" }}>
        {loading ? "This usually takes about 10 seconds." : ""}
      </p>

      <p className="privacy-note">
        <ShieldIcon size="1.4rem" />
        <span>
          We don&apos;t save your message or picture. We never open the links in it. Free, no sign-up needed.
        </span>
      </p>
    </form>
  );
}
