import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "I think I've been scammed: what to do now",
  description: "Clear steps to take straight away if you've paid a scammer, clicked a link or shared your details.",
};

export default function HelpPage() {
  return (
    <>
      <h1>I think I&apos;ve been scammed. What do I do?</h1>
      <p className="lead">
        Don&apos;t panic, and don&apos;t feel embarrassed. Scams fool careful, clever people every day. Acting quickly
        can often stop the damage.
      </p>

      <h2>Do these things now</h2>
      <ol className="numbered">
        <li>
          <strong>Call your bank.</strong> Use the number on the back of your card, not a number from the message. Tell
          them what happened. They may be able to stop or reverse a payment.
        </li>
        <li>
          <strong>Stop talking to the scammer.</strong> Hang up, don&apos;t reply, and don&apos;t send any more money,
          even if they promise to give it back.
        </li>
        <li>
          <strong>Change your passwords</strong> if you typed them into a website or gave them to someone. Start with
          your email and online banking.
        </li>
        <li>
          <strong>If someone took control of your computer,</strong> switch it off and ask a trusted person or local
          computer shop to check it.
        </li>
        <li>
          <strong>Tell someone you trust,</strong> like a family member or friend. You don&apos;t have to deal with this
          alone.
        </li>
        <li>
          <strong>Report it</strong> using the contacts below. This helps stop the scammers and protect other people.
        </li>
      </ol>

      <h2>Where to report it</h2>

      <section className="card" aria-labelledby="us">
        <h3 id="us" style={{ marginTop: 0 }}>United States</h3>
        <ul>
          <li>
            Report to the Federal Trade Commission at{" "}
            <a href="https://reportfraud.ftc.gov" rel="noopener noreferrer">ReportFraud.ftc.gov</a>
          </li>
          <li>
            Online and internet crime: the FBI at{" "}
            <a href="https://www.ic3.gov" rel="noopener noreferrer">ic3.gov</a>
          </li>
          <li>Forward scam text messages to <strong>7726</strong> (spells SPAM). It&apos;s free.</li>
        </ul>
      </section>

      <section className="card" aria-labelledby="uk">
        <h3 id="uk" style={{ marginTop: 0 }}>United Kingdom</h3>
        <ul>
          <li>
            England, Wales and Northern Ireland: Report Fraud at{" "}
            <a href="https://www.reportfraud.police.uk" rel="noopener noreferrer">reportfraud.police.uk</a> or call{" "}
            <strong>0300 123 2040</strong>. In Scotland, call Police Scotland on <strong>101</strong>.
          </li>
          <li>Forward scam texts to <strong>7726</strong>. It&apos;s free.</li>
          <li>Forward scam emails to <strong>report@phishing.gov.uk</strong></li>
          <li>
            To call your bank safely, you can dial <strong>159</strong>. It connects you to most major UK banks.
          </li>
        </ul>
      </section>

      <section className="card" aria-labelledby="eu">
        <h3 id="eu" style={{ marginTop: 0 }}>Europe</h3>
        <ul>
          <li>Call your bank first, using the number on your card.</li>
          <li>Report the scam to your local police. In an emergency, call <strong>112</strong>.</li>
          <li>
            If you bought something from a business in another EU country, the{" "}
            <a href="https://commission.europa.eu/live-work-travel-eu/consumer-rights-and-complaints/resolve-your-consumer-complaint/european-consumer-centres-network-ecc-net_en" rel="noopener noreferrer">
              European Consumer Centres
            </a>{" "}
            can help for free.
          </li>
        </ul>
      </section>

      <div className="notice notice-warn">
        <strong>Watch out for &quot;recovery&quot; scams.</strong> After a scam, people may contact you offering to get
        your money back for a fee. These are almost always scammers too.
      </div>
    </>
  );
}
