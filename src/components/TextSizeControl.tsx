"use client";

import { useSyncExternalStore } from "react";

const sizes = [
  { id: "normal", label: "A", name: "Normal text" },
  { id: "large", label: "A+", name: "Large text" },
  { id: "xlarge", label: "A++", name: "Extra large text" },
] as const;

type Size = (typeof sizes)[number]["id"];

// The current size lives on <html data-size="...">, set early by a script in the layout.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-size"] });
  return () => observer.disconnect();
}

function getSize(): Size {
  return (document.documentElement.dataset.size as Size | undefined) || "normal";
}

function applySize(next: Size) {
  document.documentElement.dataset.size = next;
  try {
    localStorage.setItem("textSize", next);
  } catch {
    // Storage can be blocked; the size still changes for this visit.
  }
}

export default function TextSizeControl() {
  const size = useSyncExternalStore(subscribe, getSize, () => "normal" as Size);

  return (
    <div className="text-size" role="group" aria-label="Text size">
      <span aria-hidden="true">Text size</span>
      {sizes.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={size === s.id}
          aria-label={s.name}
          onClick={() => applySize(s.id)}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
