"use client";

/**
 * Reads the words in a screenshot inside the visitor's own browser, using Tesseract.js.
 * The picture never leaves the device. The reading tool itself (about 5 MB) is downloaded
 * from a public CDN the first time, then the browser caches it.
 */
export async function readTextFromImage(
  dataUrl: string,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    logger: (m) => {
      if (m.status === "recognizing text" && onProgress) onProgress(Math.round(m.progress * 100));
    },
  });
  try {
    const { data } = await worker.recognize(dataUrl);
    return cleanText(data.text);
  } finally {
    await worker.terminate();
  }
}

function cleanText(text: string): string {
  return text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter((line, i, lines) => line || (i > 0 && lines[i - 1]))
    .join("\n")
    .trim();
}
