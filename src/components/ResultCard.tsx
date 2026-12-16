"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { CheckResult } from "@/lib/types";
import { InfoIcon, StopIcon, WarnIcon } from "./Icons";

// There's deliberately no green "safe" result: a missed scam costs far more than a false alarm.
const badges = {
  scam: { Icon: StopIcon, word: "STOP: This looks like a scam" },
  suspicious: { Icon: WarnIcon, word: "CAREFUL: Check before you act" },
  no_signs: { Icon: InfoIcon, word: "No usual warning signs found" },
} as const;

function asSpeech(result: CheckResult): string {
  return [
    badges[result.verdict].word,
    result.headline,
    result.summary,
    result.reasons.length ? "Warning signs we found." : "",
    ...result.reasons,
    "What to do now.",
    ...result.whatToDo,
  ]
    .filter(Boolean)
    .join(". ");
}

export default function ResultCard({ result, onReset }: { result: CheckResult; onReset: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [speaking, setSpeaking] = useState(false);
  // This card only appears after a check in the browser, so window is available here.
  const [canSpeak] = useState(() => typeof window !== "undefined" && "speechSynthesis" in window);
  const [shared, setShared] = useState("");

  useEffect(() => {
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function readAloud() {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(asSpeech(result));
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  }

  async function shareWithFamily() {
    const text = `I checked a message on ${window.location.host}.\n\n${badges[result.verdict].word}\n${result.headline}\n${result.summary}\n\nWhat to do:\n- ${result.whatToDo.join("\n- ")}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Scam check result", text });
        return;
      }
    } catch {
      return; // person closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(text);
      setShared("Copied. You can now paste it into a text or email to a family member.");
    } catch {
      window.location.href = `mailto:?subject=${encodeURIComponent("Is this a scam?")}&body=${encodeURIComponent(text)}`;
    }
  }

  const badge = badges[result.verdict];

  return (
    <section className={`result result-${result.verdict}`} aria-labelledby="result-heading">
      <div className="result-badge">
        <span className="icon"><badge.Icon size="2.2rem" /></span>
        <span>{badge.word}</span>
      </div>
      <h2 id="result-heading" ref={headingRef} tabIndex={-1}>
        {result.headline}
      </h2>
      <p>{result.summary}</p>

      {result.reasons.length > 0 && (
        <>
          <h3>{result.verdict === "no_signs" ? "Good to know" : "Warning signs we found"}</h3>
          <ul>
            {result.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </>
      )}

      <h3>What to do now</h3>
      <ol className="numbered steps">
        {result.whatToDo.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>

      <div className="notice">
        <strong>Golden rule:</strong> never pay, click a link or share a code because a message asks you to. Contact
        the company yourself, using a number or website you already trust, like the number on the back of your card.
      </div>

      <p>
        <strong>Already clicked a link, paid, or shared details?</strong>{" "}
        <Link href="/help">See what to do straight away</Link>.
      </p>

      <div className="row no-print">
        {canSpeak && (
          <button type="button" className="btn btn-secondary" onClick={readAloud}>
            {speaking ? "Stop reading" : "Read this out loud"}
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={shareWithFamily}>
          Send to a family member
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          Print
        </button>
        <button type="button" className="btn" onClick={onReset}>
          Check another message
        </button>
      </div>
      <p aria-live="polite" className="hint" style={{ marginTop: "0.8rem" }}>{shared}</p>

      <p className="result-meta">
        {result.checkedBy === "ai"
          ? "Checked by our AI assistant and our scam rules."
          : "Checked by our built-in scam rules."}{" "}
        This is guidance, not a guarantee.
      </p>
    </section>
  );
}
