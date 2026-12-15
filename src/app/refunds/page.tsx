import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Refund policy",
  description: `How refunds work for the ${site.name} Family Plan.`,
};

export default function RefundsPage() {
  return (
    <>
      <h1>Refund policy</h1>
      <p className="lead">We want you to be happy with the Family Plan. If you&apos;re not, we&apos;ll put it right.</p>

      <h2>14-day money-back promise</h2>
      <p>
        If you ask within 14 days of your first payment, we&apos;ll give you a full refund. You don&apos;t need to give
        a reason.
      </p>

      <h2>After 14 days</h2>
      <p>
        You can cancel at any time, and you won&apos;t be charged again. Your plan keeps working until the end of the
        period you&apos;ve already paid for. If you were charged by mistake, contact us and we&apos;ll look at it.
      </p>

      <h2>How to ask for a refund</h2>
      <ul>
        <li>
          Email us at <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a> with the email address you paid
          with, or
        </li>
        <li>
          Use the link in your receipt email from Paddle, our payment provider, or visit{" "}
          <a href="https://paddle.net" rel="noopener noreferrer">paddle.net</a>.
        </li>
      </ul>
      <p>Refunds go back to the card or account you paid with, usually within 5 to 10 working days.</p>
    </>
  );
}
