import type { Metadata } from "next";
import "./globals.css";

function resolveMetadataBase(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) {
    return new URL(explicit);
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }
  return new URL("http://localhost:3000");
}

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  title: {
    default: "गीता जयंती - 2026 | Gita Quiz — Ignited Youth Forum (VGEC)",
    template: "%s | Gita Quiz — Gita Jayanti 2026",
  },
  description:
    "Gita Jayanti 2026 Online Quiz Competition organized by Ignited Youth Forum (VGEC) & Vivekananda Kendra, Karnavati Vibhag — 20 Dec 2026 (10 AM – 4 PM IST).",
  openGraph: {
    type: "website",
    siteName: "Gita Quiz — Gita Jayanti 2026",
    title: "Gita Jayanti - 2026 | Online Quiz Competition — IYF VGEC",
    description:
      "Join the 20 December 2026 Shrimad Bhagavad Gita Jayanti Quiz organized by Ignited Youth Forum (VGEC) & Vivekananda Kendra Karnavati Vibhag.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gita Jayanti - 2026 | Gita Quiz — IYF VGEC",
    description:
      "20-question Shrimad Bhagavad Gita Jayanti Quiz organized by Ignited Youth Forum (VGEC).",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas text-charcoal-900 font-sans selection:bg-primary-soft selection:text-primary-active">
        <div className="flex min-h-screen flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
