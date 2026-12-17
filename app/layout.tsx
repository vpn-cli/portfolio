import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { siteConfig } from "@/content/site";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { RouteTransitionProvider } from "@/components/motion/RouteTransition";
import { ThemeProvider } from "@/components/motion/ThemeProvider";
import { FeedbackProvider } from "@/components/feedback/FeedbackProvider";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ByteNarrator } from "@/components/byte/ByteNarrator";
import { PostHogProvider } from "@/components/providers/PostHogProvider";
import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

// Inter's own slashed zero. Google's build of Inter leaves that glyph out, so the "0" alone is cut
// from Inter 4 (SIL OFL) and put ahead of it in tokens.css: every zero on the site uses it.
// No fallback face: it would cover the whole alphabet and win over Inter.
const interZero = localFont({
  src: "./fonts/inter-zero.woff",
  weight: "400 600",
  variable: "--font-zero",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+30" }],
});

export const metadata: Metadata = {
  title: `${siteConfig.name} | ${siteConfig.role}`,
  description: siteConfig.bio,
  metadataBase: new URL("https://vipin-kaushik.vercel.app"),
  openGraph: {
    title: `${siteConfig.name} | ${siteConfig.role}`,
    description: siteConfig.bio,
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteConfig.bio,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0f16" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${interZero.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(localStorage.getItem("portfolio-theme")==="dark"){document.documentElement.classList.add("dark");}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen antialiased font-body">
        <PostHogProvider>
          <ThemeProvider>
            <SmoothScrollProvider>
              <FeedbackProvider>
                <RouteTransitionProvider>
                  <ScrollReveal />
                  {children}
                  <ByteNarrator />
                </RouteTransitionProvider>
              </FeedbackProvider>
            </SmoothScrollProvider>
          </ThemeProvider>
        </PostHogProvider>
        <Analytics />
      </body>
    </html>
  );
}
