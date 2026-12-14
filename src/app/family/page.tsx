import type { Metadata } from "next";
import { freeChecksPerDay, site } from "@/lib/site";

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

      <section className="card" aria-labelledby="plan-heading">
        <h2 id="plan-heading" style={{ marginTop: 0 }}>What you get</h2>
        <p className="price">{site.familyPlanPrice}</p>
        <ul>
          <li>Unlimited checks every day, for up to 5 family members</li>
          <li>Checks for screenshots, emails, texts and website links</li>
          <li>A weekly email about new scams going round</li>
          <li>Help by email from a real person</li>
          <li>Cancel any time, with no phone calls or forms</li>
        </ul>
        {site.familyPlanUrl ? (
          <a className="btn btn-block" href={site.familyPlanUrl} rel="noopener noreferrer">
            Start the Family Plan
          </a>
        ) : (
          <p className="notice" style={{ margin: 0 }}>
            The Family Plan opens soon. Sign up for the weekly scam alert on the home page and we&apos;ll tell you
            when it&apos;s ready.
          </p>
        )}
      </section>

      <h2>Is it free to use without the plan?</h2>
      <p>Yes. Everyone can check {freeChecksPerDay} messages a day for free, with no sign-up.</p>

      <h2>Questions?</h2>
      <p>
        Email us at <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>. We reply within one working day.
      </p>
    </>
  );
}
