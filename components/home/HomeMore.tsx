"use client";

import { useRef } from "react";
import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import {
  SiApachekafka,
  SiCplusplus,
  SiDocker,
  SiDrizzle,
  SiExpress,
  SiFigma,
  SiGit,
  SiGithub,
  SiGithubactions,
  SiGsap,
  SiJavascript,
  SiK6,
  SiLinkedin,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiReact,
  SiRedis,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVitest,
  SiZod,
} from "react-icons/si";
import type { IconType } from "react-icons";
import { siteConfig } from "@/content/site";
import { experiences } from "@/content/experience";
import { trackEvent } from "@/lib/analytics";
import type { GithubActivity } from "@/lib/github";
import { NowPlaying } from "@/components/music/NowPlaying";
import { PlayNext } from "@/components/recs/PlayNext";
import { TransitionLink } from "@/components/motion/RouteTransition";
import { hand } from "@/components/surfaces/hand";
import { TypingTest } from "@/components/typing/TypingTest";
import { ContributionGraph } from "./ContributionGraph";
import { useOnShow } from "@/lib/use-on-show";
// Imported rather than linked, so a new preview gets a new URL and no cache keeps the old one.
import resumePreview from "@/public/resume-preview.webp";

const STACK_ICONS: Record<string, IconType> = {
  typescript: SiTypescript,
  javascript: SiJavascript,
  cplusplus: SiCplusplus,
  react: SiReact,
  nextjs: SiNextdotjs,
  nodejs: SiNodedotjs,
  express: SiExpress,
  postgres: SiPostgresql,
  drizzle: SiDrizzle,
  kafka: SiApachekafka,
  redis: SiRedis,
  zod: SiZod,
  docker: SiDocker,
  githubactions: SiGithubactions,
  vitest: SiVitest,
  k6: SiK6,
  vercel: SiVercel,
  supabase: SiSupabase,
  tailwind: SiTailwindcss,
  gsap: SiGsap,
  figma: SiFigma,
  git: SiGit,
};

const github = siteConfig.socials.find((social) => social.icon === "github")!;
const linkedin = siteConfig.socials.find((social) => social.icon === "linkedin")!;

const trackOpen = (destination: "github" | "linkedin" | "resume", url: string, label: string) =>
  trackEvent("outbound_click", { destination, url, location: "home_more", label });

const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(iso));

function CardGo() {
  return (
    <span className="more-go" aria-hidden="true">
      <ArrowUpRight className="h-5 w-5" strokeWidth={2.2} />
    </span>
  );
}

function ResumeCard() {
  const sheet = useRef<HTMLDivElement>(null);
  const onShow = useOnShow(sheet);

  return (
    <article data-sr className="more-card more-resume">
      <div className="more-card-head">
        <h3 className="more-card-title">
          <TransitionLink
            href="/resume"
            className="more-cover"
            data-cursor-label="Read résumé"
            trackLocation="home_more"
            trackLabel="Résumé card"
          >
            Résumé
          </TransitionLink>
        </h3>
        <CardGo />
      </div>
      <p className="more-card-text">One page: education, two internships, projects and design work.</p>
      <a
        href="/resume.pdf"
        download="Vipin-Kaushik-Resume.pdf"
        className="pill more-download"
        onClick={() => trackOpen("resume", "/resume.pdf", "Download résumé")}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Download PDF
      </a>
      <div ref={sheet} className="more-sheet">
        {onShow && (
          <Image src={resumePreview} alt="The first page of the résumé" sizes="(min-width: 1100px) 30vw, 88vw" />
        )}
      </div>
    </article>
  );
}

function GithubCard({ activity }: { activity: GithubActivity | null }) {
  return (
    <article data-sr className="more-card more-github">
      <div className="more-card-head">
        <h3 className="more-card-title">
          <SiGithub aria-hidden="true" />
          <a
            href={github.url}
            target="_blank"
            rel="noopener noreferrer"
            className="more-cover"
            data-cursor-label="Open GitHub"
            onClick={() => trackOpen("github", github.url, "GitHub card")}
          >
            GitHub
          </a>
        </h3>
        <CardGo />
      </div>
      {activity ? (
        <>
          <p className="gh-total">
            <span>{activity.total.toLocaleString("en-US")}</span> contributions in the last year
          </p>
          <ContributionGraph days={activity.days} total={activity.total} />
          <ul className="gh-repos" aria-label="Latest repositories">
            {activity.repos.map((repo) => (
              <li key={repo.name}>
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackOpen("github", repo.url, repo.name)}
                >
                  <span className="gh-repo-name">{repo.name}</span>
                  <span>
                    {repo.language ? `${repo.language}, ` : ""}
                    {shortDate(repo.pushedAt)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="more-card-text">github.com/{github.handle}</p>
      )}
    </article>
  );
}

function LinkedinCard() {
  return (
    <article data-sr className="more-card more-linkedin">
      <div className="more-card-head">
        <h3 className="more-card-title">
          <SiLinkedin aria-hidden="true" />
          <a
            href={linkedin.url}
            target="_blank"
            rel="noopener noreferrer"
            className="more-cover"
            data-cursor-label="Open LinkedIn"
            onClick={() => trackOpen("linkedin", linkedin.url, "LinkedIn card")}
          >
            LinkedIn
          </a>
        </h3>
        <CardGo />
      </div>
      <ul className="li-roles" aria-label="Internships">
        {experiences.map((job) => (
          <li key={job.company}>
            <span className="li-company">{job.company}</span>
            <span>{job.role}</span>
            <span>{job.period}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

function StackCard() {
  return (
    <article data-sr className="more-card more-stack">
      <h3 className="more-card-title">What I build with</h3>
      <ul className="stack-pills">
        {siteConfig.techStack.map((tool) => {
          const Icon = STACK_ICONS[tool.icon];
          return (
            <li key={tool.name} className="pill pill-canvas">
              {Icon && <Icon className="h-[15px] w-[15px]" aria-hidden="true" />}
              {tool.name}
            </li>
          );
        })}
      </ul>
    </article>
  );
}

export function HomeMore({ activity }: { activity: GithubActivity | null }) {
  return (
    <>
      <section aria-labelledby="more-title" data-story="home-more" className={`home-section ${hand.variable}`}>
        <div className="home-section-head">
          <h2 id="more-title" data-sr="rise" className="home-h2">
            <span>Beyond the work</span>
          </h2>
        </div>
        <div className="more-grid">
          {/* First, and full width: what is playing, and the songs visitors want played next. */}
          <NowPlaying variant="feature" className="more-music">
            <PlayNext />
          </NowPlaying>
          <ResumeCard />
          <GithubCard activity={activity} />
          <LinkedinCard />
          <StackCard />
        </div>
      </section>

      {/* The typing test closes the grid as one more band. It is a section of its own so that Mochi
          tells its chapter when it is the thing on screen, not the whole of "Beyond the work". */}
      <section
        aria-labelledby="typing-title"
        data-story="home-typing"
        className={`home-section home-typing ${hand.variable}`}
      >
        <div data-sr>
          <TypingTest titleId="typing-title" />
        </div>
      </section>
    </>
  );
}
