// One place to change the brand name, tagline and links.
export const site = {
  name: "Scam Check",
  tagline: "Got a message you're not sure about? Check it here for free.",
  description:
    "Paste a text message, email or link, or upload a screenshot. We'll tell you in plain English if it looks like a scam and what to do next.",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "help@example.com",
  youtubeUrl: process.env.NEXT_PUBLIC_YOUTUBE_URL || "",
  familyPlanUrl: process.env.NEXT_PUBLIC_FAMILY_PLAN_URL || "",
  familyPlanPrice: process.env.NEXT_PUBLIC_FAMILY_PLAN_PRICE || "$6 a month",
};

export const freeChecksPerDay = Number(process.env.FREE_CHECKS_PER_DAY || 3);
