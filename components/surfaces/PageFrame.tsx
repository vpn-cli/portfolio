import { siteConfig } from "@/content/site";
import { TransitionLink } from "@/components/motion/RouteTransition";

/** The header, footer and width shared by the plain paper pages: /projects and /resume. */
export const pageContainer = "mx-auto w-full max-w-[1600px] px-5 sm:px-8 lg:px-10 2xl:px-14";

const navLink =
  "inline-flex min-h-[44px] items-center text-[15px] font-medium transition-colors duration-[var(--m-t-hover)]";

const PAGES = [
  { href: "/projects", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Résumé" },
] as const;

export function PageHeader({
  current,
  trackLocation,
}: {
  current: (typeof PAGES)[number]["href"];
  trackLocation: string;
}) {
  return (
    <header data-reveal data-reveal-order="1" className="flex items-center justify-between gap-6 py-5">
      <TransitionLink
        href="/"
        trackLocation={trackLocation}
        trackLabel="Home"
        className="inline-flex min-h-[44px] items-center text-[16px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
      >
        {siteConfig.name}
      </TransitionLink>
      <nav aria-label="Site" className="flex items-center gap-5 sm:gap-7">
        {PAGES.map((page) =>
          page.href === current ? (
            <span key={page.href} aria-current="page" className={`${navLink} text-[var(--text-primary)]`}>
              {page.label}
            </span>
          ) : (
            <TransitionLink
              key={page.href}
              href={page.href}
              trackLocation={trackLocation}
              trackLabel={page.label}
              className={`${navLink} text-[var(--text-secondary)] hover:text-[var(--text-primary)]`}
            >
              {page.label}
            </TransitionLink>
          )
        )}
      </nav>
    </header>
  );
}

export function PageFooter() {
  return (
    <footer className="flex flex-col gap-2 py-8 text-[14px] text-[var(--text-secondary)] sm:flex-row sm:items-center sm:justify-between">
      <span>© {new Date().getFullYear()} {siteConfig.name}</span>
      <div className="flex items-center gap-6">
        {siteConfig.socials.map((s) => (
          <a
            key={s.label}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center transition-colors duration-[var(--m-t-hover)] hover:text-[var(--text-primary)]"
          >
            {s.label}
          </a>
        ))}
      </div>
    </footer>
  );
}
