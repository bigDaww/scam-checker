// One place to change the brand name, tagline and links.
export const site = {
  name: "Scam Check",
  /** Legal name of the person or company selling the plan, shown on the Terms and Refund pages. */
  businessName: process.env.NEXT_PUBLIC_BUSINESS_NAME || "Scam Check",
  tagline: "Got a message you're not sure about? Check it here.",
  description:
    "Paste a text message, email or link, or upload a screenshot. We'll tell you in plain English if it looks like a scam and what to do next.",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@corahq.online",
  youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  familyPlanPrice: process.env.NEXT_PUBLIC_FAMILY_PLAN_PRICE || "$6 a month",
};

/** Free checks each visitor gets, for life. */
export const freeChecks = Number(process.env.FREE_CHECKS || 3);

export const paddleClient = {
  token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN || "",
  priceId: process.env.NEXT_PUBLIC_PADDLE_PRICE_ID || "",
  environment: (process.env.NEXT_PUBLIC_PADDLE_ENV === "sandbox" ? "sandbox" : "production") as
    | "sandbox"
    | "production",
};
