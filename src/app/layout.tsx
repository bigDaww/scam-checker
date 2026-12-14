import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { site } from "@/lib/site";
import "./globals.css";

// Atkinson Hyperlegible was designed by the Braille Institute for readers with low vision.
const readable = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-readable",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${site.name}: Is this message a scam? Check it free`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
};

// Zoom is left on: many older readers pinch to zoom.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b4fa3",
};

// Applies the saved text size before the page paints, so the text doesn't jump.
const textSizeScript = `try{var s=localStorage.getItem("textSize");if(s==="large"||s==="xlarge")document.documentElement.dataset.size=s}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={readable.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: textSizeScript }} />
      </head>
      <body>
        <SiteHeader />
        <main id="main">
          <div className="container">{children}</div>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
