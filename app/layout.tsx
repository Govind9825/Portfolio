import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { profile } from "@/content/profile";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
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
    <html lang="en" className={`${geist.variable} ${jetbrains.variable}`}>
      <body>
        <a href="#main" className="skip-link rounded-full bg-fg px-5 py-3 font-medium text-bg">Skip to content</a>
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
