"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CheckResponse, CheckResult } from "@/lib/types";
import { readTextFromImage } from "@/lib/ocr";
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

interface CheckerProps {
  freeChecks: number;
  /** True when an AI key is set. Only then is the picture itself sent to the server. */
  sendScreenshots: boolean;
}

export default function Checker({ freeChecks, sendScreenshots }: CheckerProps) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [imageName, setImageName] = useState("");
  const [loading, setLoading] = useState(false);
  const [reading, setReading] = useState<number | null>(null);
  const [readNotice, setReadNotice] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [checksLeft, setChecksLeft] = useState<number | null>(null);
  const [onPlan, setOnPlan] = useState(false);
  const [limitReached, setLimitReached] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  // Show the right message straight away: unlimited, checks left, or none left.
  useEffect(() => {
    fetch("/api/plan")
      .then((r) => r.json())
      .then((d) => {
        if (d.paid) setOnPlan(true);
        else if (typeof d.freeChecksLeft === "number") {
          setChecksLeft(d.freeChecksLeft);
          if (d.freeChecksLeft === 0) setLimitReached(true);
        }
      })
      .catch(() => {});
  }, []);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setError("");
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That file isn't a picture. Please choose a screenshot or photo.");
      return;
    }
    let dataUrl: string;
    try {
      dataUrl = await prepareImage(file);
      setImage(dataUrl);
      setImageName(file.name);
    } catch {
      setError("We couldn't open that picture. Please try a different one.");
      return;
    }

    // Read the words in the picture here in the browser, then put them in the box.
    setReadNotice("");
    setReading(0);
    try {
      const found = await readTextFromImage(dataUrl, setReading);
      if (found.replace(/\s/g, "").length < 10) {
        setError(
          "We couldn't find clear words in that picture. Try a sharper screenshot, or type the message into the box.",
        );
        return;
      }
      setText((prev) => (prev.trim() ? `${prev.trim()}\n\n${found}` : found).slice(0, 8000));
      setReadNotice(
        "We've copied the words from your picture into the box above. Please check they look right, then press \"Check this message\".",
      );
      textRef.current?.focus();
    } catch {
      setError("We couldn't read that picture. Please type or paste the message into the box instead.");
    } finally {
      setReading(null);
    }
  }

  function removeImage() {
    setImage(null);
    setImageName("");
    setReadNotice("");
    if (fileRef.current) fileRef.current.value = "";
  }

  function reset() {
    if (!onPlan && checksLeft === 0) setLimitReached(true);
    setResult(null);
    setText("");
    removeImage();
    setError("");
    setTimeout(() => textRef.current?.focus(), 0);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (reading !== null) return;
    const imageToSend = sendScreenshots ? image : null;
    if (!text.trim() && !imageToSend) {
      setError("Please paste the message into the box, or add a screenshot.");
      textRef.current?.focus();
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, image: imageToSend }),
      });
      let data: CheckResponse;
      try {
        data = (await res.json()) as CheckResponse;
      } catch {
        // The server sent something that isn't our normal answer, e.g. a host error page.
        console.error("Check returned non-JSON, status", res.status);
        setError(`Sorry, our checker had a problem (error ${res.status}). Please try again in a minute.`);
        return;
      }
      if (data.limitReached) {
        setLimitReached(true);
        return;
      }
      if (!res.ok || !data.result) {
        setError(data.error || `Sorry, something went wrong (error ${res.status}). Please try again.`);
        return;
      }
      setResult(data.result);
      setOnPlan(data.plan === "family");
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
        <h2 style={{ marginTop: 0 }}>You&apos;ve used your {freeChecks} free checks</h2>
        <p>To keep checking messages, you can join the Family Plan.</p>
        <p>Need help right now? Here are the golden rules:</p>
        <ul>
          <li>Don&apos;t click links or call numbers in a message you&apos;re unsure about.</li>
          <li>Never share codes, passwords or PINs with anyone who contacts you.</li>
          <li>Call the company yourself, using the number on your card, bill or their official website.</li>
          <li>
            <Link href="/scams">Read how to spot the most common scams</Link>, or{" "}
            <Link href="/help">see what to do if you think you&apos;ve been scammed</Link>.
          </li>
        </ul>
        <div className="row">
          <Link className="btn" href="/family">
            Get unlimited checks with the Family Plan
          </Link>
          <Link className="btn btn-secondary" href="/family#join">
            I have a family code
          </Link>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <>
        <ResultCard result={result} onReset={reset} />
        {onPlan ? (
          <p className="hint" role="status">Family Plan: unlimited checks.</p>
        ) : (
          checksLeft !== null && (
            <p className="hint" role="status">
              {checksLeft === 0
                ? "That was your last free check. "
                : `You have ${checksLeft} free ${checksLeft === 1 ? "check" : "checks"} left. `}
              <Link href="/family">Get unlimited checks with the Family Plan</Link>.
            </p>
          )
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
        <p className="hint" role="status" aria-live="polite" style={{ marginTop: "0.6rem", marginBottom: 0 }}>
          {reading !== null &&
            `Reading the words in your picture… ${reading}%. The first time can take up to 30 seconds.`}
        </p>
      </div>

      {readNotice && (
        <p className="success" role="status" style={{ marginTop: "1rem" }}>
          {readNotice}
        </p>
      )}

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      {(onPlan || checksLeft !== null) && (
        <p className="hint" style={{ marginTop: "1rem", marginBottom: 0 }}>
          {onPlan
            ? "Family Plan: unlimited checks."
            : `You have ${checksLeft} free ${checksLeft === 1 ? "check" : "checks"} left.`}
        </p>
      )}

      <div className="row">
        <button type="submit" className="btn btn-block" disabled={loading || reading !== null}>
          {loading ? "Checking… please wait" : reading !== null ? "Reading your picture…" : "Check this message"}
        </button>
      </div>
      <p className="hint" aria-live="polite" style={{ marginTop: "0.6rem" }}>
        {loading ? "This only takes a moment." : ""}
      </p>

      <p className="privacy-note">
        <ShieldIcon size="1.4rem" />
        <span>
          We don&apos;t save your message or picture.
          {sendScreenshots ? "" : " Your picture is read on your own device."} We never open the links in a
          message. Your first {freeChecks} checks are free, with no sign-up.
        </span>
      </p>
    </form>
  );
}
