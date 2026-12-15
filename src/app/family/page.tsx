import type { Metadata } from "next";
import Link from "next/link";
import FamilyPlan from "@/components/FamilyPlan";
import { freeChecks, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Family Plan",
  description: "Unlimited scam checks for you and your family, with weekly alerts about new scams.",
};

export default function FamilyPage() {
  return (
    <>
      <h1>The Family Plan</h1>
      <p className="lead">
        Peace of mind for you and the people you care about. Many people set this up for their parents or
        grandparents.
      </p>

      <FamilyPlan />

      <h2>Is there a free option?</h2>
      <p>Yes. Everyone can check {freeChecks} messages for free, with no sign-up.</p>

      <h2>Can I cancel?</h2>
      <p>
        Yes, any time, online. Use the &quot;Manage or cancel my plan&quot; button on this page, or the link in your
        receipt email. See our <Link href="/refunds">refund policy</Link>.
      </p>

      <h2>Questions?</h2>
      <p>
        Email us at <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>. We reply within one working day.
      </p>
    </>
  );
}
