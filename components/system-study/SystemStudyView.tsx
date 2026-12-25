"use client";

import { useRef, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import { SiGithub } from "react-icons/si";
import type { SystemStudy } from "@/data/punkrose-system";
import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { trackEvent, getOutboundDestination } from "@/lib/analytics";
import { hand } from "@/components/surfaces/hand";
import { Chapter } from "@/components/case-study/CaseStudyBits";
import { CodeHighlight } from "@/components/case-study/CodeHighlight";
import { StudySwitch } from "@/components/design-study/StudySwitch";
import { useStudyPage } from "@/components/design-study/useStudyPage";
import { sticker } from "@/components/design-study/pictures";

import { Commit, PartIntro, Sources, Stamp } from "./bits";
import { boardHand } from "./board/font";
import { Next } from "./blocks/cards";
import { Drawers } from "./blocks/Drawers";
import { Estimate } from "./blocks/Estimate";
import { HALVES, HalfHead, WaysIn } from "./blocks/halves";
import { FailureCards, TradeOffs } from "./blocks/ledgers";
import { Must } from "./blocks/Must";
import { Routes } from "./blocks/Routes";
import { Sequence } from "./blocks/Sequence";
import { TableCards } from "./blocks/TableCards";
import { KeyTags, Lifetimes, Measured, Pages } from "./Diagrams";
import { RequestPath } from "./RequestPath";
import { SystemMap } from "./SystemMap";
import { SystemRail, type RailGroup } from "./SystemRail";
import { Window } from "./Window";

import "@/components/surfaces/paper.css";
import "@/components/projects/project-themes.css";
import "@/components/case-study/case-study.css";
import "@/components/design-study/design-study.css";
import "./system-study.css";
import "./blocks/blocks.css";

// The section bar: the two halves, and the chapters in each.
const RAIL: RailGroup[] = [
  {
    id: HALVES.high.id,
    word: HALVES.high.word,
    stops: [
      { id: "situation", word: "Situation" },
      { id: "task", word: "Task" },
      { id: "action", word: "Action" },
    ],
  },
  { id: HALVES.low.id, word: HALVES.low.word, stops: [{ id: "details", word: "Action" }] },
  { stops: [{ id: "result", word: "Result" }] },
];

// One of the app's own stickers, where it means something: Snoopy asleep beside "Spotify is resting".
function Sticker({ name, className }: { name: string; className?: string }) {
  const art = sticker(name);
  if (!art) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- a small cut sticker, made ahead by scripts/punkrose-pictures.mjs
    <img
      src={art.src}
      width={art.width}
      height={art.height}
      alt=""
      loading="lazy"
      decoding="async"
      draggable={false}
      className={`sy-sticker${className ? ` ${className}` : ""}`}
    />
  );
}

// The cover's picture: one request, written down as a receipt.
function Receipt({ receipt }: { receipt: SystemStudy["receipt"] }) {
  return (
    <figure className="sy-receipt">
      <figcaption className="cs-hand">{receipt.title}</figcaption>
      <div className="sy-receipt-paper">
        <p className="sy-receipt-line">
          <code>{receipt.line}</code>
        </p>
        <ol className="sy-receipt-rows">
          {receipt.rows.map((row, at) => (
            <li key={row.ask}>
              <span className="sy-receipt-n" aria-hidden="true">
                {at + 1}
              </span>
              <span className="sy-receipt-ask">{row.ask}</span>
              <span className="sy-receipt-answer">
                {row.answer}
                {row.stamp && <Stamp name={row.stamp} />}
              </span>
            </li>
          ))}
        </ol>
        <p className="sy-receipt-total">{receipt.total}</p>
        <p className="sy-receipt-source">{receipt.source}</p>
      </div>
    </figure>
  );
}

export function SystemStudyView({ study }: { study: SystemStudy }) {
  const pageRef = useRef<HTMLElement>(null);
  const scoreChars = Math.max(2, ...study.metrics.map((metric) => metric.value.length));
  useStudyPage(`${study.slug}-system`, pageRef);

  // As on the design page: the last engineering project comes before this one, the first after.
  const projects = siteConfig.projects;
  const prevProject = projects[projects.length - 1];
  const nextProject = projects[0];

  const { situation, must, estimate, task, keys, request, cache, limits, lists, failures, cap, safety, tables, redisKeys, routes, shareId, result, links } = study;

  const out = (url: string, label: string, location: string) => () =>
    trackEvent("outbound_click", {
      destination: getOutboundDestination(url, "project_repo"),
      url,
      location,
      label,
    });

  return (
    <main ref={pageRef} className={`cs-page ds-page sy-page ${hand.variable} ${boardHand.variable}`} data-slug={study.slug}>
      <SystemRail groups={RAIL} />

      {/* ━━━ COVER: the back of the paper, on the project's darkest tone ━━━ */}
      <header id="hook" className="cs-band cs-cover sy-cover" data-project-theme={study.slug} data-tone="deep" aria-label="Project overview">
        <div className="cs-wrap">
          <nav data-reveal data-reveal-order="1" aria-label="Case study navigation" className="cs-top">
            <TransitionLink href="/projects" trackLocation="case_study_nav" trackLabel="All work" className="cs-nav-pill">
              <ArrowLeft className="cs-go-back" aria-hidden="true" />
              <span>All work</span>
            </TransitionLink>

            <StudySwitch side="system" />

            <div className="cs-top-steps">
              <TransitionLink
                href={`/work/${prevProject.slug}`}
                trackLocation="case_study_nav"
                trackLabel={`Previous: ${prevProject.title}`}
                className="cs-nav-pill cs-nav-prev"
                title={`Previous project: ${prevProject.title}`}
              >
                <ArrowLeft className="cs-go-back" aria-hidden="true" />
                <span>{prevProject.title}</span>
              </TransitionLink>
              <TransitionLink
                href={`/work/${nextProject.slug}`}
                trackLocation="case_study_nav"
                trackLabel={`Next: ${nextProject.title}`}
                className="cs-nav-pill"
                title={`Next project: ${nextProject.title}`}
              >
                <span>{nextProject.title}</span>
                <ArrowRight className="cs-go-on" aria-hidden="true" />
              </TransitionLink>
            </div>
          </nav>

          <div className="cs-cover-head sy-cover-head">
            <h1 data-reveal data-reveal-order="2" className="cs-title" style={{ "--chars": study.title.length } as CSSProperties}>
              {study.title}
              <span className="sr-only">: {study.side}</span>
            </h1>
            <p data-reveal data-reveal-order="3" className="cs-hand sy-cover-side" aria-hidden="true">
              {study.side}
            </p>
          </div>

          <div className="cs-cover-grid">
            <div className="cs-cover-say">
              <p data-reveal data-reveal-order="3" className="cs-tags">
                <span className="pt-pill">
                  <span className="pt-pill-dot" aria-hidden="true" />
                  {study.year}
                </span>
                <span className="pt-pill">Made for fun</span>
                <span className="pt-pill">System design</span>
              </p>

              <p data-reveal data-reveal-order="4" className="cs-lead">
                {study.lead}
              </p>
              <p data-reveal data-reveal-order="4" className="cs-text sy-cover-text">
                {study.say}
              </p>

              <div data-reveal data-reveal-order="5">
                <WaysIn />
              </div>

              <div data-reveal data-reveal-order="5" className="cs-ctas">
                <TransitionLink
                  href={links.design}
                  trackLocation="case_study_hero"
                  trackLabel="Read the design study"
                  className="btn-primary cs-cta"
                >
                  <span>Read the design study</span>
                  <ArrowRight aria-hidden="true" />
                </TransitionLink>
                <a
                  href={links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-ph-capture-attribute-location="case_study_hero"
                  onClick={out(links.repo, "GitHub", "case_study_hero")}
                  className="btn-secondary cs-cta"
                >
                  <SiGithub aria-hidden="true" />
                  <span>GitHub</span>
                  <ArrowUpRight className="cs-cta-out" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div data-reveal data-reveal-order="6" className="cs-cover-see sy-cover-see">
              <Receipt receipt={study.receipt} />
            </div>

            <dl className="cs-facts cs-cover-facts">
              <div className="cs-fact">
                <dt>role</dt>
                <dd>{study.role}</dd>
              </div>
              <div className="cs-fact">
                <dt>when</dt>
                <dd>{study.timeline}</dd>
              </div>
              <div className="cs-fact cs-fact-wide">
                <dt>built with</dt>
                <dd>
                  <ul className="cs-stack">
                    {study.stack.map((tool) => (
                      <li key={tool} className="pt-pill">
                        {tool}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>

          <div className="cs-proof" data-watch>
            <p className="cs-proof-note">
              <span>every number says where it came from</span>
              <svg viewBox="0 0 46 34" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path pathLength={1} d="M3 5c13-3 27 2 30 23" />
                <path pathLength={1} d="M23 20.5 33.5 29 41 17" />
              </svg>
            </p>
            <ul className="cs-scores" style={{ "--chars": scoreChars } as CSSProperties}>
              {study.metrics.map((metric) => (
                <li key={metric.label} className="cs-score">
                  <span className="cs-score-value">{metric.value}</span>
                  <span className="cs-score-label">{metric.label}</span>
                  <p className="cs-score-how">{metric.how}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      {/* ━━━ THE CASEBOOK, in two halves, on squared paper ━━━ */}
      <div className="cs-band cs-paper warm-scope sy-paper">
        <div className="cs-wrap cs-chapters">
          {/* ━━━ HIGH LEVEL: what are the parts, and why these? ━━━ */}
          <HalfHead name="high" />

          <Chapter letter="S" word="Situation">
            <div id="situation" className="cs-block cs-block-wide">
              <section aria-label="Situation" className="cs-block">
                <div className="cs-intro">
                  <h2 className="cs-h2 sy-h2-long">{situation.heading}</h2>
                  <p className="cs-say">{situation.summary}</p>
                </div>
              </section>

              <section id="must" aria-label={must.heading} className="cs-block">
                <PartIntro hand={must.hand} heading={must.heading} />
                <Must does={must.does} is={must.is} not={must.not} />
              </section>
            </div>
          </Chapter>

          {/* The whiteboard takes the whole width of the page, so it stands under the chapter's opening and not beside the big letter. */}
          <section aria-label={situation.map.title} className="cs-block sy-board-row">
            <SystemMap map={situation.map} />
          </section>

          {/* The estimate goes on in the column beside the big letters. */}
          <div className="cs-chapter sy-chapter-on">
            <div aria-hidden="true" />
            <div className="cs-body">
              <section id="estimate" aria-label={estimate.heading} className="cs-block">
                <PartIntro hand={estimate.hand} heading={estimate.heading} />
                <Estimate given={estimate.given} sums={estimate.sums} so={estimate.so} note={estimate.note} honest={estimate.honest} />
                <Sources files={estimate.sources} />
              </section>
            </div>
          </div>

          <Chapter letter="T" word="Task">
            <section id="task" aria-label="Task" className="cs-block">
              <div className="cs-intro">
                <h2 className="cs-h2">{task.heading}</h2>
                <p className="cs-say">{task.summary}</p>
              </div>
              <ul className="cs-goals">
                {task.goals.map((goal, idx) => (
                  <li key={goal.title} className="cs-tile cs-goal cs-rise" data-watch style={{ "--i": idx } as CSSProperties}>
                    <span className="cs-hand">rule {idx + 1}</span>
                    <h3 className="cs-h3">{goal.title}</h3>
                    <p className="cs-goal-target">
                      <span className="cs-marker">{goal.target}</span>
                    </p>
                    <p className="cs-text">{goal.detail}</p>
                  </li>
                ))}
              </ul>
            </section>
          </Chapter>

          <Chapter letter="A" word="Action">
            <div id="action" className="cs-block cs-block-wide">
              {/* ── One door ── */}
              <section id="request" aria-label="The life of one request" className="cs-block">
                <PartIntro hand={request.hand} heading={request.heading} say={request.say} />
                <RequestPath request={request} />
                <div className="cs-tile sy-words sy-exception cs-rise" data-watch>
                  <h3 className="cs-h3">{request.exception.title}</h3>
                  <p className="cs-text">{request.exception.text}</p>
                  <Commit commit={request.exception.commit} />
                </div>
                <p className="cs-text sy-honest">{request.honest}</p>
                <Sources files={request.sources} />
              </section>

              {/* ── CAP ── */}
              <section id="cap" aria-label="CAP: what each store may be wrong about" className="cs-block">
                <PartIntro hand={cap.hand} heading={cap.heading} say={cap.say} />
                <TradeOffs rows={cap.rows} />
                <div className="sy-pair">
                  <div className="cs-tile sy-words sy-letters cs-rise" data-watch>
                    <p className="cs-text">{cap.twice}</p>
                    <Commit commit={cap.commit} />
                    <Sticker name="love-letters" className="sy-letters-sticker" />
                  </div>
                  <p className="sy-price cs-rise" data-watch>
                    {cap.careful}
                  </p>
                </div>
                <Sources files={cap.sources} />
              </section>

              {/* ── When something breaks ── */}
              <section id="failures" aria-label="When something breaks" className="cs-block">
                <PartIntro hand={failures.hand} heading={failures.heading} say={failures.say} />
                <FailureCards rows={failures.rows} />
                <div className="cs-tile sy-words cs-rise" data-watch>
                  <h3 className="cs-h3">{failures.optimistic.title}</h3>
                  <p className="cs-text">{failures.optimistic.text}</p>
                </div>
                <Sources files={failures.sources} />
              </section>

              {/* ── What changes when it grows ── */}
              <section id="next" aria-label={result.next.title} className="cs-block">
                <Next title={result.next.title} text={result.next.say} items={result.next.items} />
              </section>
            </div>
          </Chapter>

          {/* ━━━ LOW LEVEL: what exactly is in them? ━━━ */}
          <HalfHead name="low" />

          <Chapter letter="A" word="Action, up close">
            <div id="details" className="cs-block cs-block-wide">
              {/* ── The keys ── */}
              <section id="keys" aria-label="Signing in" className="cs-block">
                <PartIntro hand={keys.hand} heading={keys.heading} say={keys.say} />
                <Sequence lanes={keys.lanes} steps={keys.steps} />
                <KeyTags keys={keys} />
                <p className="sy-price cs-rise" data-watch>
                  {keys.price}
                </p>
                <div className="sy-pair">
                  <div className="cs-tile sy-words cs-rise" data-watch>
                    <h3 className="cs-h3">{keys.refresh.title}</h3>
                    <p className="cs-text">{keys.refresh.text}</p>
                  </div>
                  <div className="cs-tile sy-words cs-rise" data-watch>
                    <h3 className="cs-h3">{keys.unknown.title}</h3>
                    <p className="cs-text">{keys.unknown.text}</p>
                    <Commit commit={keys.unknown.commit} />
                  </div>
                </div>
                <div className="cs-rise" data-watch>
                  <CodeHighlight
                    filename={keys.refresh.code.filename}
                    language={keys.refresh.code.language}
                    code={keys.refresh.code.code}
                    explanation={keys.refresh.code.note}
                    contextUrl={keys.refresh.code.href}
                  />
                </div>
                <Sources files={keys.sources} />
              </section>

              {/* ── The memory ── */}
              <section id="cache" aria-label="The cache" className="cs-block">
                <PartIntro hand={cache.hand} heading={cache.heading} say={cache.say} />
                <Lifetimes cache={cache} />
                <div className="sy-pair">
                  <p className="cs-text">{cache.browser}</p>
                  <p className="cs-text">{cache.key}</p>
                </div>
                <Measured measured={cache.measured} />
                <p className="sy-price cs-rise" data-watch>
                  {cache.price}
                </p>
                <p className="cs-text sy-honest">{cache.found}</p>
                <div className="cs-rise" data-watch>
                  <CodeHighlight
                    filename={cache.code.filename}
                    language={cache.code.language}
                    code={cache.code.code}
                    explanation={cache.code.note}
                    contextUrl={cache.code.href}
                  />
                </div>
                <Sources files={cache.sources} />
              </section>

              {/* ── The budget ── */}
              <section id="limits" aria-label="The limits" className="cs-block">
                <PartIntro hand={limits.hand} heading={limits.heading} say={limits.say} />
                <ol className="sy-layers">
                  {limits.layers.map((layer, idx) => (
                    <li key={layer.where} className="cs-tile sy-layer cs-rise" data-watch style={{ "--i": idx } as CSSProperties}>
                      <span className="cs-hand">limit {idx + 1}</span>
                      <h3 className="cs-h3">{layer.where}</h3>
                      <p className="cs-text">{layer.rule}</p>
                    </li>
                  ))}
                </ol>
                <div className="cs-rise" data-watch>
                  <Window window={limits.window} />
                </div>
                <div className="sy-pair">
                  <div className="cs-tile sy-words cs-rise" data-watch>
                    <h3 className="cs-h3">{limits.script.title}</h3>
                    <p className="cs-text">{limits.script.text}</p>
                  </div>
                  <div className="cs-tile sy-words sy-resting cs-rise" data-watch>
                    <h3 className="cs-h3">{limits.after.title}</h3>
                    <ul className="cs-list">
                      {limits.after.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <p className="cs-text">{limits.after.note}</p>
                    <Sticker name="nightcap" className="sy-resting-sticker" />
                  </div>
                </div>
                <div className="cs-rise" data-watch>
                  <CodeHighlight
                    filename={limits.script.code.filename}
                    language={limits.script.code.language}
                    code={limits.script.code.code}
                    explanation={limits.script.code.note}
                    contextUrl={limits.script.code.href}
                  />
                </div>
                <p className="cs-text sy-honest">{limits.honest}</p>
                <Sources files={limits.sources} />
              </section>

              {/* ── Long lists ── */}
              <section id="lists" aria-label="Long lists" className="cs-block">
                <PartIntro hand={lists.hand} heading={lists.heading} say={lists.say} />
                <div className="sy-sizes-block cs-rise" data-watch>
                  <ul className="sy-sizes">
                    {lists.sizes.map((size) => (
                      <li key={size.what}>
                        <b>{size.n}</b>
                        <span>{size.what}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="cs-small">{lists.sizesNote}</p>
                </div>
                <Pages pacing={lists.pacing} />
                <p className="cs-text sy-honest">{lists.place}</p>
                <div className="cs-tile sy-words cs-rise" data-watch>
                  <h3 className="cs-h3">{lists.choice.title}</h3>
                  <p className="cs-text">{lists.choice.text}</p>
                  <p className="cs-text">{lists.choice.cursors}</p>
                  <p className="cs-small">{lists.honest}</p>
                </div>
                <Sources files={lists.sources} />
              </section>

              {/* ── The tables ── */}
              <section id="tables" aria-label={tables.heading} className="cs-block">
                <PartIntro hand={tables.hand} heading={tables.heading} say={tables.say} />
                <TableCards tables={tables.tables} apart={tables.apart} />
                <Sources files={tables.sources} />
              </section>

              {/* ── The keys in Redis ── */}
              <section id="redis" aria-label={redisKeys.heading} className="cs-block">
                <PartIntro hand={redisKeys.hand} heading={redisKeys.heading} say={redisKeys.say} />
                <Drawers groups={redisKeys.groups} notes={redisKeys.notes} />
                <Sources files={redisKeys.sources} />
              </section>

              {/* ── The routes ── */}
              <section id="routes" aria-label={routes.heading} className="cs-block">
                <PartIntro hand={routes.hand} heading={routes.heading} say={routes.say} />
                <Routes marks={routes.marks} routes={routes.routes} no={routes.no} />
                <p className="cs-text sy-honest">{routes.honest}</p>
                <Sources files={routes.sources} />
              </section>

              {/* ── The id of a song link ── */}
              <section id="share-id" aria-label={shareId.heading} className="cs-block">
                <PartIntro hand={shareId.hand} heading={shareId.heading} say={shareId.text} />
                <Sources files={shareId.sources} />
              </section>

              {/* ── Safety, short ── */}
              <section id="safety" aria-label="Safety" className="cs-block">
                <PartIntro hand={safety.hand} heading={safety.heading} />
                <ol className="sy-closed">
                  {safety.items.map((item, idx) => (
                    <li key={idx} className="cs-tile cs-rise" data-watch style={{ "--i": idx } as CSSProperties}>
                      <p className="cs-text">{item.text}</p>
                      {item.commit && <Commit commit={item.commit} />}
                    </li>
                  ))}
                </ol>
                <Sources files={safety.sources} />
              </section>
            </div>
          </Chapter>
        </div>
      </div>

      {/* ━━━ R: what it gave, with the sources ━━━ */}
      <div className="cs-band ds-result" data-project-theme={study.slug}>
        <div className="cs-wrap">
          <Chapter letter="R" word="Result">
            <section id="result" aria-label="Result" className="cs-block">
              <div className="cs-intro">
                <h2 className="cs-h2">{result.heading}</h2>
                <p className="cs-say">{result.summary}</p>
              </div>

              <ul className="cs-outcomes">
                {result.outcomes.map((outcome, idx) => (
                  <li key={outcome.title} className="cs-tile cs-outcome cs-rise" data-watch style={{ "--i": idx } as CSSProperties}>
                    <h3 className="cs-h3">{outcome.title}</h3>
                    <div className="cs-was">
                      <span className="cs-hand">{outcome.first.label}</span>
                      <p className="cs-text">{outcome.first.text}</p>
                    </div>
                    <div className="cs-now">
                      <span className="cs-hand">{outcome.then.label}</span>
                      <p className="cs-now-text">{outcome.then.text}</p>
                    </div>
                    <p className="cs-small cs-outcome-source">{outcome.source}</p>
                  </li>
                ))}
              </ul>

              <div className="cs-tile sy-proof cs-rise" data-watch>
                <div className="ds-part-words">
                  <h3 className="cs-h3">{result.proof.title}</h3>
                  <p className="cs-text">{result.proof.text}</p>
                </div>
                <ul className="sy-tests">
                  {result.proof.tests.map((test) => (
                    <li key={test.path}>
                      <a href={test.href} target="_blank" rel="noopener noreferrer">
                        {test.path.split("/").pop()}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <TransitionLink
                href={links.design}
                trackLocation="case_study_result"
                trackLabel={result.other.cta}
                className="cs-tile sy-other cs-rise"
                data-watch
              >
                <span className="sy-other-words">
                  <span className="cs-hand">{result.other.hand}</span>
                  <span className="cs-h2 ds-h2-small">{result.other.title}</span>
                  <span className="cs-text">{result.other.text}</span>
                </span>
                <span className="btn-primary cs-cta sy-other-go">
                  <span>{result.other.cta}</span>
                  <ArrowRight aria-hidden="true" />
                </span>
              </TransitionLink>
            </section>
          </Chapter>
        </div>
      </div>

      {/* ━━━ Hello ━━━ */}
      <section className="cs-band cs-hello cs-paper warm-scope" aria-label="Contact">
        <div className="cs-wrap cs-hello-row">
          <div className="cs-hello-words">
            <h2 className="cs-h2">{study.hello.heading}</h2>
            <p className="cs-say">{study.hello.text}</p>
          </div>

          <a
            href={`mailto:${siteConfig.email}`}
            data-ph-capture-attribute-location="case_study_footer"
            onClick={() =>
              trackEvent("outbound_click", {
                destination: "email",
                url: `mailto:${siteConfig.email}`,
                location: "case_study_footer",
                label: "Send email",
              })
            }
            className="btn-primary cs-cta"
          >
            <Mail aria-hidden="true" />
            <span>Send email</span>
          </a>
        </div>
      </section>

      {/* ━━━ Back to the engineering work, in its own colours ━━━ */}
      <footer className="cs-band cs-next-band ds-next-band" data-project-theme={nextProject.slug}>
        <TransitionLink
          href={`/work/${nextProject.slug}`}
          trackLocation="case_study_nav"
          trackLabel={`Next Case Study: ${nextProject.title}`}
          className="cs-next cs-wrap"
        >
          <span className="cs-next-inner">
            <span className="cs-next-hand">next up</span>
            <span className="cs-next-row">
              <span className="cs-next-title" style={{ "--chars": nextProject.title.length } as CSSProperties}>
                {nextProject.title}
              </span>
              <span className="cs-next-go">
                <ArrowRight aria-hidden="true" />
              </span>
            </span>
            <span className="cs-next-line">{nextProject.tagline}</span>
          </span>
        </TransitionLink>

        {/* The very last thing on the page, small and alone in its corner */}
        <p className="cs-wrap ds-fan-line">
          <small>{study.footerLine}</small>
        </p>
      </footer>
    </main>
  );
}
