import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";

// Stock changes often, so every visit shows the latest cars.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: { default: "Elite Drive Motors | Cars for sale", template: "%s | Elite Drive Motors" },
  description: "Browse cars for sale at Elite Drive Motors, then call or message us on WhatsApp. No account needed.",
};
export const viewport: Viewport = { themeColor: "#020A0F", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
