import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Great_Vibes, Tiro_Devanagari_Sanskrit } from "next/font/google";
import { wedding } from "@/data/wedding";
import seo from "@/../content/ui/seo.json";
import "./globals.css";

/** Replaces {name} placeholders in an editable string. */
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));

const display = Cormorant_Garamond({ variable: "--nf-display", subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"] });
const sans = DM_Sans({ variable: "--nf-sans", subsets: ["latin"] });
const script = Great_Vibes({ variable: "--nf-script", subsets: ["latin"], weight: "400" });
const deva = Tiro_Devanagari_Sanskrit({ variable: "--nf-deva", subsets: ["devanagari"], weight: "400", preload: false });

const names = { bride: wedding.bride, groom: wedding.groom, familyName: wedding.familyName };
const title = fill(seo.title, names);
const description = fill(seo.description, names);

export const metadata: Metadata = {
  metadataBase: new URL(wedding.siteUrl),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "en_IN", siteName: fill(seo.siteName, names) },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#4a1425",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${script.variable} ${deva.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
