import type { Metadata } from "next";
import { aiEnabled } from "@/lib/ai";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How we handle the messages you check and your email address, in plain English.",
};

export default function PrivacyPage() {
  return (
    <>
      <h1>Privacy, in plain English</h1>

      <h2>The messages you check</h2>
      <ul>
        <li>We don&apos;t save the messages or pictures you check.</li>
        <li>We never open or visit the links in them.</li>
        {aiEnabled() ? (
          <li>
            To check a message, we send it to our AI provider (Anthropic). They process it to give you an answer and
            don&apos;t use it to train their AI.
          </li>
        ) : (
          <>
            <li>
              If you add a screenshot, the words are read on your own phone or computer. The picture itself is never
              sent to us.
            </li>
            <li>Your message is checked by our own rules. It isn&apos;t sent to any AI company.</li>
          </>
        )}
        <li>Please remove things like bank card numbers before you paste a message, if you can.</li>
      </ul>

      <h2>Your email address</h2>
      <ul>
        <li>If you sign up for scam alerts, we keep your email address only to send you those alerts.</li>
        <li>We never sell or share it.</li>
        <li>Every email has an unsubscribe link. You can also email us to be removed.</li>
      </ul>

      <h2>Payments</h2>
      <ul>
        <li>
          Payments for the Family Plan are handled by Paddle, our payment provider. Paddle collects your name, email
          and payment details. We never see your card details.
        </li>
        <li>We keep a record of your plan and family code so the plan works on your family&apos;s devices.</li>
      </ul>

      <h2>Cookies</h2>
      <p>
        We use small cookies to count your free checks, to remember if this device is on the Family Plan, and to
        count the devices using a family code. We don&apos;t use advertising or tracking cookies. To stop people
        misusing the site, we count checks per internet connection each day using a scrambled code made from your
        internet address. We don&apos;t store the address itself. Your text size choice
        is saved on your own device.
      </p>

      <h2>Contact us</h2>
      <p>
        Questions, or want your details removed? Email{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>
    </>
  );
}
