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

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://widodo.my.id";

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: "Widodo — Backend Developer",
    template: "%s — Widodo",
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
  authors: [{ name: "Widodo", url: BASE_URL }],
  creator: "Widodo",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "yHJFkBLxrqfxNdeLyWl37RVQbvQhvc3u05N2_8frifA",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: BASE_URL,
    siteName: "Widodo Portfolio & Notes",
    title: "Widodo — Backend Developer",
    description:
      "Personal portfolio and engineering notes of Widodo, Backend Developer.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Widodo — Backend Developer",
    description:
      "Personal portfolio and engineering notes of Widodo, Backend Developer.",
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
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
