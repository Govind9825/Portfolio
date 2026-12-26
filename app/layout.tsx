import type { Metadata, Viewport } from "next";
import { Big_Shoulders, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";

const display = Big_Shoulders({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-big-shoulders",
  display: "swap",
});
const sans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${profile.name} · AI agents and interfaces`, template: `%s · ${profile.name}` },
  description: profile.sub,
  authors: [{ name: profile.name }],
  openGraph: {
    type: "website",
    title: profile.name,
    description: profile.headline,
    siteName: profile.name,
  },
  twitter: { card: "summary_large_image", title: profile.name, description: profile.headline },
};

export const viewport: Viewport = {
  themeColor: "#0a1020",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <a
          href="#main"
          className="skip-link rounded bg-signal px-4 py-2 font-medium text-signal-ink"
        >
          Skip to content
        </a>
        <div className="build-grid" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
