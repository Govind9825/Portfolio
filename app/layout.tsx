import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, JetBrains_Mono, Source_Serif_4 } from "next/font/google";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { profile } from "@/content/profile";
import "./globals.css";

// Stand-ins for Anthropic's licensed typefaces: an editorial serif for display, a clean grotesque for text.
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-text", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], variable: "--font-serif", display: "swap", axes: ["opsz"] });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const title = `${profile.name}, ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title,
  description: profile.intro,
  authors: [{ name: profile.name }],
  openGraph: { type: "website", title, description: profile.intro, siteName: profile.name },
  twitter: { card: "summary_large_image", title, description: profile.intro },
};
export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark light", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable} ${jetbrains.variable}`}>
      <body>
        <a href="#main" className="skip-link rounded-full bg-fg px-5 py-3 font-medium text-bg">Skip to content</a>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
