import Link from "next/link";
import Checker from "@/components/Checker";
import SubscribeForm from "@/components/SubscribeForm";
import { aiEnabled } from "@/lib/ai";
import { freeChecksPerDay, site } from "@/lib/site";

export default function Home() {
  return (
    <>
      <h1>Is this message a scam?</h1>
      <p className="lead">{site.description}</p>

      <Checker freeChecks={freeChecksPerDay} sendScreenshots={aiEnabled()} />

      <div className="notice">
        <strong>Golden rule:</strong> if a message asks you to pay, click a link or share a code, stop. Contact the
        company yourself using a number you already trust, like the one on the back of your bank card.
      </div>

      <h2>How it works</h2>
      <ol className="numbered">
        <li>
          <strong>Copy and paste</strong> the message into the box, or add a screenshot of it.
        </li>
        <li>
          <strong>Press &quot;Check this message&quot;.</strong> We look for the warning signs scammers use.
        </li>
        <li>
          <strong>Read your answer</strong> in plain English, with clear steps on what to do next. You can have it read
          out loud or send it to a family member.
        </li>
      </ol>

      <h2>Scams going round right now</h2>
      <ul>
        <li>Fake parcel delivery texts asking for a small fee</li>
        <li>&quot;Hi Mum, this is my new number&quot; messages</li>
        <li>Calls or texts pretending to be your bank, asking you to move money</li>
        <li>Unpaid toll or parking fine texts</li>
      </ul>
      <p>
        <Link href="/scams">See how to spot the most common scams</Link>
      </p>

      <section className="card" aria-labelledby="alerts-heading">
        <h2 id="alerts-heading" style={{ marginTop: 0 }}>
          Get a free weekly scam alert
        </h2>
        <SubscribeForm />
      </section>
    </>
  );
}
