import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

const title = "Next.js Template";
const description = "A modern Next.js template for building production-ready web applications.";
const vercelHost =
  process.env.VERCEL_ENV === "preview"
    ? process.env.VERCEL_URL
    : (process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL);
const siteUrl = new URL(
  process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
);
const image = {
  alt: "A sculpted black N above the words Next.js Template on a field of fine diagonal lines.",
  height: 630,
  type: "image/png",
  url: new URL("/og.png", siteUrl).href,
  width: 1200,
};

export const metadata: Metadata = {
  description,
  metadataBase: siteUrl,
  openGraph: { description, images: [image], title, type: "website", url: siteUrl },
  title,
  twitter: { card: "summary_large_image", description, images: [image], title },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // `suppressHydrationWarning` only silences mismatches one level deep on <html>, so it covers
    // attributes injected by browser extensions (e.g. Grammarly, dark-mode toggles) without hiding
    // hydration errors from our own components.
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        {process.env.NODE_ENV === "development" ? (
          <Script
            crossOrigin="anonymous"
            src="https://unpkg.com/react-grab/dist/index.global.js"
            strategy="lazyOnload"
          />
        ) : null}
      </body>
    </html>
  );
}
