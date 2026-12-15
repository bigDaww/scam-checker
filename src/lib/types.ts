export type Verdict = "scam" | "suspicious" | "no_signs";

export interface CheckResult {
  verdict: Verdict;
  /** Short headline, e.g. "This looks like a fake parcel delivery text". */
  headline: string;
  /** One or two plain sentences explaining the verdict. */
  summary: string;
  /** Warning signs found, in plain language. */
  reasons: string[];
  /** Concrete next steps for the person. */
  whatToDo: string[];
  /** Name of the scam type if known, e.g. "Fake delivery text". */
  scamType?: string;
  /** "ai" when the AI checked it, "rules" when only built-in rules ran. */
  checkedBy: "ai" | "rules";
}

export interface CheckResponse {
  result?: CheckResult;
  error?: string;
  freeChecksLeft?: number;
  limitReached?: boolean;
  plan?: "family";
}

export const verdictRank: Record<Verdict, number> = {
  no_signs: 0,
  suspicious: 1,
  scam: 2,
};
