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
    default: "Gita Quiz | Shrimad Bhagavad Gita Quiz — 20 Dec 2026",
    template: "%s | Gita Quiz",
  },
  description:
    "Join the 20 December 2026 Shrimad Bhagavad Gita Quiz—test your insight across Karma Yoga, Bhakti, and Jnana with instant scorecards.",
  openGraph: {
    type: "website",
    siteName: "Gita Quiz",
    title: "Gita Quiz | Shrimad Bhagavad Gita Quiz — 20 Dec 2026",
    description:
      "Participate in the Shrimad Bhagavad Gita Quiz and view your instant score summary.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gita Quiz | Shrimad Bhagavad Gita Quiz — 20 Dec 2026",
    description:
      "Test your Shrimad Bhagavad Gita wisdom with instant scorecards and chapter references.",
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
