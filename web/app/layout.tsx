import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  preload: false,
});

export const metadata: Metadata = {
  ...(siteConfig.url ? { metadataBase: new URL(siteConfig.url) } : {}),
  title: {
    default: siteConfig.title,
    template: "%s | ASCII Gaze",
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [...siteConfig.keywords],
  authors: [{ name: "ASCII Gaze contributors", url: siteConfig.repoUrl }],
  creator: "ASCII Gaze",
  publisher: "ASCII Gaze",
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: "/",
    siteName: siteConfig.name,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "ASCII Gaze — turn video into ASCII art, free and private in your browser",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [
      {
        url: "/og.png",
        alt: "ASCII Gaze — turn video into ASCII art, free and private in your browser",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  themeColor: siteConfig.themeColor,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url ?? ""}/#website`,
      name: siteConfig.name,
      url: siteConfig.url ?? "/",
      description: siteConfig.description,
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      "@id": `${siteConfig.url ?? ""}/#webapp`,
      name: siteConfig.name,
      url: siteConfig.url ?? "/",
      description: siteConfig.description,
      applicationCategory: "MultimediaApplication",
      operatingSystem: "Any (runs in a modern web browser)",
      browserRequirements: "Requires JavaScript and Canvas; MP4 export additionally needs WebCodecs with H.264.",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      featureList: [
        "Convert video to ASCII art entirely in the browser",
        "Export animated GIF, MP4 (H.264), WebM, PNG frame and PNG sprite sheet",
        "Live preview with adjustable columns, FPS, character ramp, colour, invert and fill",
        "No uploads, no account, no sign-up",
      ],
      sameAs: [siteConfig.repoUrl],
    },
  ],
};

// Explicit props type (not the generated global `LayoutProps`) so
// `tsc --noEmit` passes on a fresh checkout before any `next build`
// has generated `next-env.d.ts` / `.next/types` — CI runs typecheck first.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>
        <a
          href="#studio"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-cyan-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline-none focus:ring-2 focus:ring-cyan-200"
        >
          Skip to the studio
        </a>
        {children}
        <script
          type="application/ld+json"
          // Static, trusted payload assembled above; `<` is escaped per Next.js JSON-LD guidance.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
