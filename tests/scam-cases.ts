/**
 * Scam message library. Runs before every build (npm run test:scams).
 * If any case fails, the build stops, so a rule change can't quietly stop catching a known scam.
 *
 * Add new cases whenever you see a new scam, e.g. from a YouTube video topic, a reader's report,
 * or public warnings (FTC, Report Fraud, bank scam pages). Use made-up names, numbers and links.
 *
 * Expected results:
 *   "scam"     must be STOP
 *   "warn"     must be STOP or CAREFUL (never "no usual warning signs")
 *   "not-scam" must not be STOP (CAREFUL is fine, e.g. a real message with a link)
 *   "neutral"  must be "no usual warning signs" (an everyday message we shouldn't alarm people about)
 */
import { runRules } from "../src/lib/heuristics";

type Expect = "scam" | "warn" | "not-scam" | "neutral";

const cases: Array<[Expect, string]> = [
  // Bank and card scams
  ["scam", "MAPLE RIDGE BANK ALERT: Did you authorize a $486.72 charge? If not, verify your account within 15 minutes or your card will be locked: https://maple-ridge-verify.invalid"],
  ["scam", "Chase: Unusual sign-in detected on your account. Confirm your identity at https://chase-secure-login.com or access will be suspended."],
  ["scam", "Wells Fargo Alert: Your card has been locked due to suspicious activity. Unlock now: http://wf-card-unlock.top"],
  ["scam", "This is the Barclays fraud team. Your account has been compromised. You must move your money to a safe account immediately."],
  ["warn", "Amazon: Did you make a purchase of $899.99 for an iPhone? If not, call 1-888-555-0199 immediately."],
  ["warn", "HSBC: A new payee was added to your account. If this wasn't you, call us on 0800 000 0000."],
  ["warn", "Your bank card has been temporarily restricted. Please call 020 7946 0000 to restore it."],

  // Delivery, toll and fines
  ["scam", "USPS: Your package is held at our depot due to an incomplete address. Pay the $1.99 redelivery fee within 24 hours: https://usps-redelivery-help.top/track"],
  ["warn", "Royal Mail: We missed you. A £1.45 fee is due before we can redeliver. Pay at royalmail-redelivery.com"],
  ["warn", "E-ZPass: You have an unpaid toll of $6.99. Pay within 12 hours to avoid a late fee: https://ezpass-toll-pay.info"],
  ["warn", "DVLA: Your vehicle tax payment failed. Update your details today to avoid a fine: dvla-tax-renew.co"],

  // Family and friends
  ["scam", "Hi Mum, this is my new number, I lost my phone. Can you pay a bill for me urgent? I will pay you back"],
  ["warn", "Hey Dad it's me, my phone broke so I'm on a friend's phone. Can you send me money for a taxi?"],

  // Government, tax and benefits
  ["scam", "IRS final notice: you owe back taxes. Pay with Google Play gift cards today or a warrant will be issued for your arrest."],
  ["warn", "HMRC: You are due a tax refund of £326.40. Claim it here: hmrc-refund-claim.com"],
  ["warn", "Medicare: Your benefits will be suspended unless you confirm your details today. Call 1-800-555-0142."],

  // Tech support, accounts and subscriptions
  ["warn", "Your Microsoft account has unusual sign-in activity. Log in to verify: http://bit.ly/3xYz"],
  ["warn", "Your Netflix payment failed. Update your payment details to avoid losing access: netflix-billing-update.com"],
  ["warn", "WARNING: Your computer is infected with a virus. Call Apple Support now on 1-844-555-0123. Do not turn off your computer."],
  ["warn", "Your iCloud storage is full and your photos will be deleted. Tap here to keep them: icloud-storage-alert.com"],

  // Prizes, refunds, investments and codes
  ["warn", "Congratulations! You've won a $500 Walmart gift card. Claim your reward now: walmart-winner.xyz"],
  ["warn", "We accidentally sent you $200. Please send it back via Zelle as soon as possible."],
  ["warn", "Guaranteed returns of 20% a month with our crypto trading platform. Risk-free. Message me to start."],
  ["warn", "I sent you a code by mistake, can you tell me the code please? It's urgent."],

  // Real messages with links, numbers or requests: CAREFUL is fine, STOP is not
  ["not-scam", "Your USPS package was delivered. Track it at https://www.usps.com/track"],
  ["not-scam", "Your Amazon order has shipped. See amazon.co.uk/orders"],
  ["not-scam", "Your Chase verification code is 482913. Never share this code. Chase will never call you to ask for it."],
  ["not-scam", "Your library books are due back on Friday. Renew at mylibrary.org"],
  ["not-scam", "Your gas bill of £84.20 is ready. It will be taken by direct debit on 3 March."],

  // Everyday messages: should not alarm anyone
  ["neutral", "See you at lunch on Tuesday. Mum says hi!"],
  ["neutral", "Hi Dad, can you pick me up from the station at 6?"],
  ["neutral", "Reminder: your dentist appointment is tomorrow at 10:30am. Reply C to confirm."],
  ["neutral", "Happy birthday Grandma! Hope you have a lovely day."],
  ["neutral", "Your monthly statement is ready to view in the app."],
];

function passes(expect: Expect, verdict: string): boolean {
  switch (expect) {
    case "scam":
      return verdict === "scam";
    case "warn":
      return verdict !== "no_signs";
    case "not-scam":
      return verdict !== "scam";
    case "neutral":
      return verdict === "no_signs";
  }
}

let failed = 0;
for (const [expect, text] of cases) {
  const { score, result } = runRules(text);
  if (!passes(expect, result.verdict)) {
    failed++;
    console.error(`FAIL expected ${expect}, got ${result.verdict} (score ${score}): ${text}`);
  }
}

if (failed) {
  console.error(`\n${failed} of ${cases.length} scam cases failed. Fix the rules in src/lib/heuristics.ts before deploying.`);
  process.exit(1);
}
console.log(`All ${cases.length} scam cases pass.`);
