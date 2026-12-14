import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Common scams and how to spot them",
  description: "The scams most often sent to older people in the US, UK and Europe, and the signs that give them away.",
};

const scams = [
  {
    name: "Fake parcel delivery texts",
    what: "A text says a parcel couldn't be delivered and asks you to pay a small fee or update your address through a link.",
    signs: ["You weren't expecting a parcel", "A small fee, like $1.99 or £1.45", "A link that isn't the courier's real website"],
  },
  {
    name: "\"Hi Mum, this is my new number\"",
    what: "Someone pretends to be your child or grandchild on a new number. Soon they ask for money for an urgent bill.",
    signs: ["A new number you don't know", "They can't talk on the phone", "An urgent request to pay someone else's account"],
  },
  {
    name: "Bank or police impersonation",
    what: "A caller says they're from your bank's fraud team or the police. They say your money is at risk and you must move it to a \"safe account\".",
    signs: ["Asked to move money", "Asked for a code sent to your phone", "Told not to tell anyone, even the bank branch"],
  },
  {
    name: "Unpaid toll or parking fine",
    what: "A text says you owe a toll or fine and will be charged more unless you pay through a link today.",
    signs: ["A deadline of today or tomorrow", "A link instead of an official letter", "You don't remember using that road"],
  },
  {
    name: "Fake tech support",
    what: "A pop-up or call says your computer has a virus. They ask you to call a number or let them take control of your computer.",
    signs: ["A loud warning pop-up with a phone number", "Asked to install AnyDesk or TeamViewer", "Asked to pay for a \"fix\" by gift card"],
  },
  {
    name: "Tax office, benefits or Medicare",
    what: "A message claims to be from the IRS, HMRC, Social Security or Medicare, offering a refund or threatening action.",
    signs: ["Contact by text or a threatening phone call", "A refund you didn't ask for", "Threats of arrest or court"],
  },
  {
    name: "Romance and investment scams",
    what: "A friendly stranger online builds trust over weeks, then talks about an investment or asks for help with money.",
    signs: ["You've never met in person or on video", "Guaranteed returns or crypto", "Stories about emergencies that need money"],
  },
  {
    name: "Prize and lottery wins",
    what: "You're told you've won a prize, but must pay a fee or give bank details to claim it.",
    signs: ["You didn't enter", "A fee to collect", "Pressure to claim it quickly"],
  },
];

export default function ScamsPage() {
  return (
    <>
      <h1>Common scams and how to spot them</h1>
      <p className="lead">
        Scammers use the same few tricks again and again. If you know the signs, you can spot them before they do any
        harm.
      </p>

      <ul className="scam-list">
        {scams.map((s) => (
          <li key={s.name}>
            <h2 style={{ marginTop: 0, fontSize: "1.3rem" }}>{s.name}</h2>
            <p>{s.what}</p>
            <p style={{ marginBottom: "0.3rem" }}><strong>Warning signs:</strong></p>
            <ul>
              {s.signs.map((sign) => (
                <li key={sign}>{sign}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <div className="notice">
        <strong>Got one of these?</strong> <Link href="/">Paste it into the checker</Link> and we&apos;ll look at it
        for you.
      </div>
    </>
  );
}
