import type { Metadata } from "next";
import Link from "next/link";
import { freeChecks, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of service",
  description: `The terms for using ${site.name} and the Family Plan.`,
};

export default function TermsPage() {
  return (
    <>
      <h1>Terms of service</h1>
      <p className="lead">
        These terms cover your use of {site.name}, run by {site.businessName}. By using the site, you agree to them.
      </p>

      <h2>What we provide</h2>
      <ul>
        <li>
          {site.name} checks messages for common signs of scams and explains what to do next. It gives guidance, not a
          guarantee. A message can be a scam even if we don&apos;t find warning signs.
        </li>
        <li>
          Always check with the company or person directly, using contact details you already trust, before you send
          money or share personal details.
        </li>
        <li>We are not responsible for losses caused by acting, or not acting, on a result from the site.</li>
      </ul>

      <h2>Free checks</h2>
      <p>Everyone can check {freeChecks} messages for free. We may change the number of free checks in future.</p>

      <h2>The Family Plan</h2>
      <ul>
        <li>The Family Plan is a subscription that renews automatically until you cancel it.</li>
        <li>It gives unlimited checks on up to 5 devices, using your family code. Please only share it with family.</li>
        <li>
          You can cancel at any time from the Family Plan page or the link in your receipt email. Your plan keeps
          working until the end of the period you&apos;ve paid for.
        </li>
        <li>
          See our <Link href="/refunds">refund policy</Link>.
        </li>
      </ul>

      <h2>Payments</h2>
      <p>
        Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all
        our orders. Paddle provides all customer service inquiries and handles returns.
      </p>

      <h2>Fair use</h2>
      <p>
        Please don&apos;t use automated tools to send checks, try to get around the free check limit, or use the site
        to break the law. We may stop access for anyone who does.
      </p>

      <h2>Changes and contact</h2>
      <p>
        We may update these terms. If we make big changes, we&apos;ll show a notice on the site. Questions? Email{" "}
        <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>.
      </p>
    </>
  );
}
