import type { Metadata } from "next";
import { JetBrains_Mono, Lora, Newsreader, Plus_Jakarta_Sans } from "next/font/google";
import React from "react";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ReaderControlsModal } from "@/components/reader/ReaderControlsModal";
import { ToastContainer } from "@/components/ui/Toast";
import { siteConfig } from "@/data/siteConfig";
import { SITE_URL } from "@/lib/api";
import { Providers } from "./providers";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap"
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap"
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap"
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap"
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s — ${siteConfig.name}`
  },
  description: siteConfig.description,
  keywords: siteConfig.defaultKeywords,
  authors: [{ name: siteConfig.author }],
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    images: [{ url: siteConfig.defaultImage, width: 1200, height: 630 }]
  },
  twitter: {
    card: "summary_large_image"
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1
    }
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${lora.variable} ${jakarta.variable} ${jetbrains.variable} scroll-smooth`}
      suppressHydrationWarning
    >
      <body className="bg-[#fafaf9] text-[#111827] antialiased selection:bg-amber-200 selection:text-stone-900 min-h-screen flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CookieBanner />
          <ReaderControlsModal />
          <ToastContainer />
        </Providers>
      </body>
    </html>
  );
}
