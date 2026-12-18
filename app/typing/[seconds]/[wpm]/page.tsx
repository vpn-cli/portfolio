import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { hand } from "@/components/surfaces/hand";
import { VIPIN_BEST_WPM } from "@/components/typing/best";
import { TypingTest } from "@/components/typing/TypingTest";
import { siteConfig } from "@/content/site";
import { readResultPath, resultPath } from "@/lib/typing-shared";
import "@/components/surfaces/paper.css";
import "@/components/typing/typing-page.css";

// Where the typing test's Share button points: the score that was sent, and the test under it, set
// to the same length, for whoever opens the link. The number comes from the link itself, so the page
// says what was sent rather than vouching for it, and stays out of search results.
type Params = Promise<{ seconds: string; wpm: string }>;

// None are drawn at build time; each is drawn on its first visit and kept.
export function generateStaticParams() {
  return [];
}

function verdict(wpm: number) {
  if (wpm > VIPIN_BEST_WPM) return `That beats Vipin’s ${VIPIN_BEST_WPM}. Your turn.`;
  if (wpm === VIPIN_BEST_WPM) return "That ties Vipin’s best. Your turn.";
  return `Vipin’s best is ${VIPIN_BEST_WPM}. Your turn.`;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { seconds: secondsParam, wpm: wpmParam } = await params;
  const result = readResultPath(secondsParam, wpmParam);
  if (!result) return { title: "Not found" };
  const { seconds, wpm } = result;

  const title = `${wpm} WPM on Vipin’s typing test`;
  const description = `${wpm} words a minute in ${seconds} seconds. ${verdict(wpm)}`;
  // The preview picture comes from opengraph-image.tsx beside this file.
  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: resultPath(seconds, wpm),
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function TypingResultPage({ params }: { params: Params }) {
  const { seconds: secondsParam, wpm: wpmParam } = await params;
  const result = readResultPath(secondsParam, wpmParam);
  if (!result) notFound();
  const { seconds, wpm } = result;

  return (
    <main className="warm-scope tp">
      <header className="tp-bar">
        <TransitionLink href="/" trackLocation="typing_result" className="tp-wordmark">
          {siteConfig.name}
        </TransitionLink>
      </header>

      <section aria-labelledby="tp-title" className="tp-intro">
        <p className="tp-kicker">Sent from Vipin’s typing test</p>
        <h1 id="tp-title" className="tp-title">
          {wpm} words a minute in {seconds} seconds.
        </h1>
        <p className="tp-lead">{verdict(wpm)}</p>
      </section>

      <section aria-labelledby="typing-title" className={`tp-test ${hand.variable}`}>
        <TypingTest titleId="typing-title" startWith={seconds} />
      </section>

      <p className="tp-more">
        <TransitionLink href="/" trackLocation="typing_result" className="tp-link">
          See the rest of Vipin’s site
        </TransitionLink>
      </p>
    </main>
  );
}
