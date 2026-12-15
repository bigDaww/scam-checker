import Link from "next/link";
import { site } from "@/lib/site";
import { ShieldIcon } from "./Icons";
import TextSizeControl from "./TextSizeControl";

export function SiteHeader() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="container">
          <Link href="/" className="brand">
            <ShieldIcon size="1.5em" /> {site.name}
          </Link>
          <TextSizeControl />
        </div>
      </header>
      <nav className="main-nav" aria-label="Main">
        <div className="container">
          <ul>
            <li><Link href="/">Check a message</Link></li>
            <li><Link href="/scams">Common scams</Link></li>
            <li><Link href="/help">I think I&apos;ve been scammed</Link></li>
            <li><Link href="/family">Family plan</Link></li>
          </ul>
        </div>
      </nav>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <ul>
          <li><Link href="/privacy">Privacy</Link></li>
          <li><Link href="/terms">Terms</Link></li>
          <li><Link href="/refunds">Refunds</Link></li>
          <li><Link href="/help">Report a scam</Link></li>
          <li><a href={`mailto:${site.supportEmail}`}>Email us: {site.supportEmail}</a></li>
          {site.youtubeUrl && (
            <li><a href={site.youtubeUrl} rel="noopener noreferrer">Watch our videos on YouTube</a></li>
          )}
        </ul>
        <p>
          {site.name} gives guidance, not a guarantee. If you&apos;re unsure, contact the company directly using a
          number you already trust, like the one on the back of your bank card.
        </p>
      </div>
    </footer>
  );
}
