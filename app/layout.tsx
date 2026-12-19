import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/content/site";
import { SmoothScrollProvider } from "@/components/motion/SmoothScrollProvider";
import { RouteTransitionProvider } from "@/components/motion/RouteTransition";
import { ThemeProvider } from "@/components/motion/ThemeProvider";
import { FeedbackProvider } from "@/components/feedback/FeedbackProvider";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { Narrator } from "@/components/narrator/Narrator";
import { PostHogProvider } from "@/components/providers/PostHogProvider";
import { VercelAnalytics } from "@/components/providers/VercelAnalytics";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const title = `${siteConfig.name} · ${siteConfig.tagline}`;

export const metadata: Metadata = {
  title,
  description: siteConfig.summary,
  metadataBase: new URL(siteConfig.url),
  openGraph: {
    title,
    description: siteConfig.summary,
    siteName: siteConfig.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: siteConfig.summary,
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
    <html lang="en" className={inter.variable} suppressHydrationWarning>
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
                  <Narrator />
                </RouteTransitionProvider>
              </FeedbackProvider>
            </SmoothScrollProvider>
          </ThemeProvider>
        </PostHogProvider>
        <VercelAnalytics />
      </body>
    </html>
  );
}
