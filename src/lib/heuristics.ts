import type { CheckResult, Verdict } from "./types";

/**
 * Built-in scam rules. These run on every check, with or without AI.
 * They never visit links; they only read the text the person pasted.
 */

interface Rule {
  id: string;
  weight: number;
  pattern: RegExp;
  reason: string;
  scamType?: string;
}

const rules: Rule[] = [
  {
    id: "safe-account",
    weight: 5,
    pattern: /\bsafe account\b|\bmove (your|the) money\b|\btransfer (your|the) (money|savings|funds) to\b/i,
    reason:
      "It asks you to move your money to a \"safe account\". Real banks and police never ask you to do this.",
    scamType: "Bank or police impersonation",
  },
  {
    id: "gift-cards",
    weight: 4,
    pattern:
      /\b(gift ?cards?|itunes cards?|apple cards?|google play cards?|steam cards?|amazon cards?|vouchers?)\b/i,
    reason:
      "It mentions paying with gift cards or vouchers. No real company, government office or bank takes payment this way.",
  },
  {
    id: "crypto-wire",
    weight: 3,
    pattern: /\b(bitcoin|crypto(currency)?|usdt|western union|moneygram|wire transfer|bitcoin atm)\b/i,
    reason:
      "It asks for payment by cryptocurrency or money wire. Money sent this way is almost impossible to get back.",
  },
  {
    id: "codes",
    weight: 3,
    pattern:
      /\b(one[- ]time (pass)?code|verification code|security code|otp|pin( number)?|passcode|6[- ]digit code)\b/i,
    reason:
      "It talks about a security code or PIN. Never share these with anyone who contacts you, even if they say they're from your bank.",
  },
  {
    id: "credentials",
    weight: 3,
    pattern:
      /\b(confirm|verify|update|re-?enter|provide)\b[^.\n]{0,40}\b(password|login|account details|card (number|details)|bank details|social security|ssn|national insurance)\b/i,
    reason: "It asks you to confirm passwords, card details or other private information.",
  },
  {
    id: "verify-account",
    weight: 3,
    pattern:
      /\b(verify|confirm|validate|re-?activate|unlock|secure|update)\b[^.\n]{0,25}\b(your )?(account|identity|card|details|information|payment (method|details|info))\b|\b(log ?in|sign ?in)\b[^.\n]{0,30}\b(to )?(verify|confirm|restore|unlock|avoid)\b/i,
    reason:
      "It asks you to \"verify\" or \"confirm\" your account or card. Banks and companies don't ask you to do this through a message link.",
  },
  {
    id: "fraud-alert",
    weight: 2,
    pattern:
      /\b(did you|have you) (authori[sz]e|make|approve|attempt|request)\b(?:[^.\n?]|\.\d){0,60}\b(charge|payment|purchase|transaction|transfer|withdrawal|sign-?in|log-?in)\b|\b(unusual|suspicious|unauthori[sz]ed|unrecogni[sz]ed) (activity|charge|payment|purchase|transaction|sign-?in|log-?in|access)\b/i,
    reason:
      "It's a \"suspicious charge\" alert. Scammers copy these to scare you. Check by calling the number on the back of your card, not one in the message.",
    scamType: "Fake bank alert",
  },
  {
    id: "urgency",
    weight: 2,
    pattern:
      /\b(urgent|immediately|right away|act now|final (notice|warning|reminder)|within \d+ (minutes?|mins?|hours?|hrs?|days?)|in the next \d+ (minutes?|hours?)|today only|last chance|will be (suspended|closed|locked|blocked|frozen|restricted|cancell?ed|deleted|disabled|terminated|charged)|has been (suspended|locked|blocked|restricted|frozen|disabled))\b/i,
    reason:
      "It tries to rush you or scare you. Scammers want you to act before you have time to think or ask someone.",
  },
  {
    id: "threat",
    weight: 3,
    pattern: /\b(arrest|warrant|legal action|court action|bailiffs?|deport(ed|ation)?|police will)\b/i,
    reason:
      "It threatens arrest, court or legal action. Government offices send letters first. They don't threaten you by text or phone.",
    scamType: "Government impersonation",
  },
  {
    id: "delivery",
    weight: 2,
    pattern:
      /\b(parcel|package|delivery|shipment|redeliver(y)?|customs (fee|charge)|held at (our )?depot|address (is )?(incomplete|incorrect))\b/i,
    reason:
      "It's about a parcel or delivery. Fake delivery texts are one of the most common scams. Check by going to the courier's own website yourself.",
    scamType: "Fake delivery message",
  },
  {
    id: "toll",
    weight: 3,
    pattern: /\b(unpaid tolls?|toll (balance|charges?|road)|e-?zpass|fastrak|sunpass|congestion charge|pcn)\b/i,
    reason:
      "It says you owe a toll or road charge. Fake toll texts are very common right now.",
    scamType: "Fake toll or fine",
  },
  {
    id: "prize",
    weight: 3,
    pattern:
      /\b(you('ve| have)? won|winner|lottery|prize|claim your (reward|gift|prize)|selected (to receive|for)|free (iphone|gift))\b/i,
    reason: "It says you've won something you didn't enter. Real prizes don't ask you to pay or click a link to claim.",
    scamType: "Fake prize",
  },
  {
    // A family greeting on its own is normal, so it only adds a little. It matters alongside the signs below.
    id: "family-greeting",
    weight: 1,
    pattern: /\b(hi|hello|hey) (mum|mom|mam|dad|grandma|grandpa|nan|nana)\b/i,
    reason:
      "It's written as if from a family member. If it asks for money, call them on the number you already have for them.",
  },
  {
    id: "family",
    weight: 3,
    pattern:
      /\b(new (phone )?number|lost my phone|broke my phone|phone (is )?broken|can'?t (call|talk) right now)\b/i,
    reason:
      "It claims to be a family member on a new number. Call them on their old number or ask a question only they would know.",
    scamType: "Family member impersonation",
  },
  {
    id: "money-request",
    weight: 2,
    pattern:
      /\b(can|could) you (please )?(pay|send|transfer|lend|cover)\b|\b(pay|paying) (you|it) back\b|\bpay (a|this|the) bill for me\b|\bsend (me )?money\b/i,
    reason: "It asks you to pay or send money. Always check who you're really talking to first, by calling them on a number you already know.",
  },
  {
    id: "tech-support",
    weight: 3,
    pattern:
      /\b(virus (detected|found)|your (computer|pc|device) (is|has been) (infected|hacked|compromised)|microsoft support|apple support|anydesk|teamviewer|remote access|call (this number|us) (now|immediately))\b/i,
    reason:
      "It says your computer has a problem and asks you to call or give remote access. Microsoft and Apple never contact you like this.",
    scamType: "Fake tech support",
  },
  {
    id: "tax-benefits",
    weight: 2,
    pattern: /\b(irs|hmrc|tax refund|tax rebate|social security administration|benefits? (payment|suspended)|medicare|cost of living payment)\b/i,
    reason:
      "It claims to be from the tax office or a benefits office. These offices don't send refunds or threats by text message.",
    scamType: "Government impersonation",
  },
  {
    id: "investment",
    weight: 3,
    pattern: /\b(guaranteed (returns?|profit)|double your money|investment opportunity|trading (platform|account)|risk[- ]free)\b/i,
    reason:
      "It promises guaranteed or very high returns. Real investments can't promise this.",
    scamType: "Investment scam",
  },
  {
    id: "refund-overpay",
    weight: 3,
    pattern: /\b(overpaid|refund (is )?(pending|due|waiting)|accidentally sent you|send (it|the money) back)\b/i,
    reason: "It's about a refund or money sent to you \"by mistake\". This is a common trick to get you to send money.",
    scamType: "Refund scam",
  },
];

// Texts from real banks often include this line. It lowers the "codes" signal.
const legitCodeNotice = /\b(never|do not|don'?t) share (this|the|your) code\b/i;

const urlShorteners = [
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "cutt.ly", "rb.gy", "ow.ly",
  "shorturl.at", "tiny.cc", "rebrand.ly", "t.ly", "s.id", "lnkd.in",
];

const riskyTlds = [
  "top", "xyz", "icu", "click", "vip", "cfd", "sbs", "rest", "buzz", "live",
  "cyou", "monster", "quest", "gq", "tk", "ml", "cf", "ga", "zip", "mov", "info",
];

// Endings reserved for testing that no real website can use.
const reservedTlds = ["invalid", "test", "example", "localhost", "local"];

// Words scammers put in fake web addresses, e.g. "bank-verify-login.com".
const lureWords = [
  "verify", "verification", "secure", "security", "login", "signin", "account", "update", "confirm",
  "alert", "support", "billing", "unlock", "refund", "claim", "wallet", "auth", "validate", "helpdesk",
];

// Brand name -> real domains. A link that uses the brand name on another domain is a red flag.
const brands: Record<string, string[]> = {
  paypal: ["paypal.com", "paypal.me"],
  amazon: ["amazon.com", "amazon.co.uk", "amazon.de", "amazon.fr", "amazon.it", "amazon.es", "amazon.nl", "amazon.ca"],
  apple: ["apple.com"],
  icloud: ["icloud.com", "apple.com"],
  microsoft: ["microsoft.com", "live.com", "office.com"],
  netflix: ["netflix.com"],
  usps: ["usps.com"],
  ups: ["ups.com"],
  fedex: ["fedex.com"],
  dhl: ["dhl.com", "dhl.de", "dhl.co.uk"],
  royalmail: ["royalmail.com"],
  evri: ["evri.com"],
  hmrc: ["gov.uk"],
  irs: ["irs.gov"],
  chase: ["chase.com"],
  wellsfargo: ["wellsfargo.com"],
  bankofamerica: ["bankofamerica.com"],
  barclays: ["barclays.co.uk", "barclays.com"],
  hsbc: ["hsbc.co.uk", "hsbc.com"],
  natwest: ["natwest.com"],
  lloyds: ["lloydsbank.com"],
  santander: ["santander.co.uk", "santander.com"],
  ebay: ["ebay.com", "ebay.co.uk", "ebay.de"],
  facebook: ["facebook.com"],
  whatsapp: ["whatsapp.com"],
  google: ["google.com"],
  coinbase: ["coinbase.com"],
  ezpass: ["e-zpassny.com", "ezpassnj.com", "e-zpassiag.com"],
};

// Real company domains that contain a brand name but aren't in the list above.
const knownGoodDomains = [
  "amazonaws.com", "amazon.co.jp", "amazon.com.au", "googleapis.com", "googleusercontent.com",
  "microsoftonline.com", "applecard.apple", "paypal-community.com", "facebookmail.com",
];

/**
 * True if a web address uses a brand name as one of its words, e.g. "usps-help.top" or "paypalsecure.com".
 * Short names (ups, dhl, irs) must be a whole word, so "groups.io" doesn't count as UPS.
 * Longer names also count at the start of a word ("paypalsecure"), but not inside one ("pineapple").
 */
function usesBrandName(host: string, brand: string): boolean {
  if (knownGoodDomains.includes(registrableDomain(host))) return false;
  return host.split(/[.-]/).some((word) => word === brand || (brand.length >= 5 && word.startsWith(brand)));
}

const multiPartSuffixes = ["co.uk", "org.uk", "gov.uk", "ac.uk", "com.au", "co.nz", "co.za", "com.br"];

function registrableDomain(host: string): string {
  const parts = host.toLowerCase().replace(/\.$/, "").split(".");
  if (parts.length <= 2) return parts.join(".");
  const lastTwo = parts.slice(-2).join(".");
  if (multiPartSuffixes.includes(lastTwo)) return parts.slice(-3).join(".");
  return lastTwo;
}

export function extractLinks(text: string): string[] {
  const found = text.match(/\b((https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d+)?(\/[^\s]*)?)/gi) || [];
  const ipLinks = text.match(/\bhttps?:\/\/\d{1,3}(\.\d{1,3}){3}[^\s]*/gi) || [];
  return Array.from(new Set([...found, ...ipLinks])).slice(0, 20);
}

function hostOf(link: string): string | null {
  try {
    const url = new URL(/^https?:\/\//i.test(link) ? link : `http://${link}`);
    return url.hostname.toLowerCase();
  } catch {
    return null;
  }
}

interface Signal {
  weight: number;
  reason: string;
  scamType?: string;
}

function linkSignals(text: string): { signals: Signal[]; count: number } {
  const signals: Signal[] = [];
  const links = extractLinks(text);
  let count = 0;
  for (const link of links) {
    // Skip plain email addresses picked up by the pattern.
    if (/@/.test(link) && !/^https?:/i.test(link)) continue;
    const host = hostOf(link);
    if (!host) continue;
    count++;
    const domain = registrableDomain(host);
    const tld = host.split(".").pop() || "";

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
      signals.push({ weight: 4, reason: `The link "${link}" is a string of numbers instead of a company name. Real companies don't do this.` });
      continue;
    }
    if (host.includes("xn--")) {
      signals.push({ weight: 4, reason: `The link "${host}" uses hidden look-alike letters to copy a real website name.` });
    }
    if (urlShorteners.includes(domain) || urlShorteners.includes(host)) {
      signals.push({ weight: 2, reason: `The link "${link}" is shortened, so you can't see where it really goes.` });
    }
    if (riskyTlds.includes(tld)) {
      signals.push({ weight: 2, reason: `The link ends in ".${tld}". Scam websites often use endings like this.` });
    }
    for (const [brand, official] of Object.entries(brands)) {
      if (usesBrandName(host, brand) && !official.includes(domain)) {
        signals.push({
          weight: 6,
          reason: `The link "${host}" uses the name "${brand}" but it is not ${brand}'s real website (${official[0]}).`,
          scamType: "Fake website",
        });
        break;
      }
    }
    if (reservedTlds.includes(tld)) {
      signals.push({
        weight: 4,
        reason: `The link ends in ".${tld}". That ending can't belong to a real company website.`,
      });
    }
    const lureWord = host.split(/[.-]/).find((w) => lureWords.includes(w));
    if (lureWord && !knownGoodDomains.includes(domain) && host.includes("-")) {
      signals.push({
        weight: 2,
        reason: `The web address "${host}" uses the word "${lureWord}" to look official. Real companies rarely name their websites like this.`,
      });
    }
    if ((host.match(/-/g) || []).length >= 3) {
      signals.push({ weight: 1, reason: `The web address "${host}" has lots of dashes, which is common on fake sites.` });
    }
  }
  return { signals, count };
}

const whatToDoByVerdict: Record<Verdict, string[]> = {
  scam: [
    "Don't reply, don't click any links and don't call any number in the message.",
    "Don't send money, gift cards or codes, even if they say it's urgent.",
    "If it claims to be your bank or a company, contact them yourself using the number on your card or their official website.",
    "Delete the message. You can report it first: our \"Report a scam\" page shows you how.",
  ],
  suspicious: [
    "Don't click links or call numbers in the message yet.",
    "Check it yourself: go to the company's official website or call the number on your card or bill.",
    "Ask a family member or friend to look at it with you.",
  ],
  no_signs: [
    "No checker is perfect, so stay careful.",
    "If it later asks for money, codes or personal details, check with the company directly using a number you already trust.",
  ],
};

export function verdictFromScore(score: number): Verdict {
  if (score >= 6) return "scam";
  if (score >= 3) return "suspicious";
  return "no_signs";
}

export function runRules(text: string): { score: number; result: CheckResult } {
  const signals: Signal[] = [];

  for (const rule of rules) {
    if (!rule.pattern.test(text)) continue;
    let weight = rule.weight;
    if (rule.id === "codes" && legitCodeNotice.test(text)) weight = 1;
    signals.push({ weight, reason: rule.reason, scamType: rule.scamType });
  }
  const links = linkSignals(text);
  signals.push(...links.signals);

  // A link in a message about your bank, card or account is a red flag on its own.
  if (links.count > 0 && /\b(bank|card|account|banking|credit union)\b/i.test(text)) {
    signals.push({
      weight: 2,
      reason:
        "It's about your bank, card or account and includes a link. Banks don't ask you to sort out problems through a link in a message.",
    });
  }

  // A bare phone number on its own: we can't judge it from rules alone.
  const onlyPhone = /^[\s+()\-.\d]{7,20}$/.test(text.trim());

  const score = signals.reduce((sum, s) => sum + s.weight, 0);
  let verdict: Verdict = onlyPhone ? "suspicious" : verdictFromScore(score);
  signals.sort((a, b) => b.weight - a.weight);
  const scamType = signals.find((s) => s.scamType)?.scamType;
  let reasons = Array.from(new Set(signals.map((s) => s.reason))).slice(0, 6);

  // Safety floor: anything with a link, phone number, money or a request to act is never "no signs".
  const caution = cautionReasons(text, links.count);
  const raisedByFloor = verdict === "no_signs" && caution.length > 0;
  if (raisedByFloor) {
    verdict = "suspicious";
    reasons = [...caution, ...reasons].slice(0, 6);
  }

  let headline: string;
  let summary: string;
  if (onlyPhone) {
    headline = "We can't judge a phone number on its own";
    summary =
      "A number alone doesn't tell us much, because scammers can fake caller ID. Paste the message they sent, or tell us what the caller said.";
  } else if (verdict === "scam") {
    headline = scamType ? `This looks like a scam: ${scamType.toLowerCase()}` : "This looks like a scam";
    summary = "We found several warning signs that scammers use. Please don't act on this message.";
  } else if (raisedByFloor) {
    headline = "Check this yourself before you act";
    summary =
      "We didn't find the usual scam signs, but this message asks you to do something, or has a link, number or money in it. Scams can look just like real messages, so check it yourself first.";
  } else if (verdict === "suspicious") {
    headline = "Be careful with this one";
    summary = "We found some warning signs. Check it with the company directly before you do anything.";
  } else {
    headline = "We didn't spot the usual warning signs";
    summary =
      "That doesn't mean it's safe. Scammers change their tricks all the time. If it asks for money or private details, check with the company directly.";
  }

  return {
    score,
    result: {
      verdict,
      headline,
      summary,
      reasons,
      whatToDo: whatToDoByVerdict[verdict],
      scamType,
      checkedBy: "rules",
    },
  };
}

const phonePattern = /(?:\+|\b)\d[\d\s().-]{7,}\d\b/;
const moneyPattern =
  /[$£€]\s?\d|\b\d+(?:[.,]\d+)?\s?(?:usd|gbp|eur|dollars?|pounds?|euros?|bucks)\b/i;
const actionPattern =
  /\b(?:pay|payment due|click|tap (?:here|the link|below)|log ?in|sign ?in|download|install|scan (?:the|this) (?:qr|code)|call (?:us|now|back|this number|immediately|\d)|(?:send|share|give|tell|read)(?: me| us)?(?: the| your| this)? (?:code|pin|password|passcode))\b/i;

/**
 * Plain-language reasons why a message needs checking, even without scam signs.
 * Used as a safety floor: if any apply, the result is never "no signs".
 */
export function cautionReasons(text: string, linkCount?: number): string[] {
  const reasons: string[] = [];
  const count = linkCount ?? extractLinks(text).filter((l) => !/@/.test(l) || /^https?:/i.test(l)).length;
  if (count > 0) {
    reasons.push(
      "It has a link. Even if a message looks real, don't use the link. Type the company's website address yourself, or use their app.",
    );
  }
  if (phonePattern.test(text)) {
    reasons.push(
      "It has a phone number. Scammers often give their own number. Call the company on a number you already trust instead.",
    );
  }
  if (moneyPattern.test(text)) {
    reasons.push("It mentions money. Never pay because a message asks you to, until you've checked it's real.");
  }
  if (actionPattern.test(text)) {
    reasons.push(
      "It asks you to do something, like pay, log in, call or share a code. Check it's real before you do.",
    );
  }
  return reasons;
}

export { whatToDoByVerdict };
