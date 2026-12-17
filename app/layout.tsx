import type { Metadata } from "next";
import {
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Source_Serif_4,
} from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { Suspense } from "react";
import { DEFAULT_AUTHOR, SITE_URL } from "@/lib/config/site";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import "./globals.css";
import "highlight.js/styles/github-dark.css";

const fontSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const fontSerif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const fontMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${DEFAULT_AUTHOR} — Backend Developer`,
    template: `%s — ${DEFAULT_AUTHOR}`,
  },
  description:
    "Personal portfolio and engineering notes of Widodo, a Backend Developer specializing in scalable backend systems, APIs, NestJS, Go, and PostgreSQL.",
  keywords: [
    "Widodo",
    "Backend Developer",
    "Software Engineer",
    "NestJS",
    "Go",
    "PostgreSQL",
    "Docker",
    "Web Developer Indonesia",
    "Portfolio Widodo",
  ],
  authors: [{ name: DEFAULT_AUTHOR, url: SITE_URL }],
  creator: DEFAULT_AUTHOR,
  verification: {
    google: "yHJFkBLxrqfxNdeLyWl37RVQbvQhvc3u05N2_8frifA",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: `${DEFAULT_AUTHOR} Portfolio & Notes`,
    title: `${DEFAULT_AUTHOR} — Backend Developer`,
    description:
      "Personal portfolio and engineering notes of Widodo, Backend Developer.",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: `${DEFAULT_AUTHOR} — Backend Developer`,
    description:
      "Personal portfolio and engineering notes of Widodo, Backend Developer.",
    images: [DEFAULT_OG_IMAGE.url],
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
          {children}
          <Toaster />
          <Suspense fallback={null}>
            <AnalyticsTracker />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
