import type { Metadata } from "next";
import Link from "next/link";
import { PickList } from "@/components/admin/PickList";
import { SignIn } from "@/components/admin/SignIn";
import { hand } from "@/components/surfaces/hand";
import { readCounts, readPicks } from "@/lib/admin-picks";
import { isAdmin } from "@/lib/admin-session";
import { isPickStatus, type AdminPick, type PickStatus } from "@/lib/admin-shared";
import { getDb } from "@/lib/db";
import { isSpotifyConfigured } from "@/lib/spotify";
import { signOut } from "./actions";
import "@/components/surfaces/paper.css";
import "@/components/recs/recs.css";
import "@/components/admin/admin.css";

export const metadata: Metadata = {
  title: "Song picks · Admin",
  robots: { index: false, follow: false },
};

// Every request reads the session cookie and the database, so nothing here is cached.
export const dynamic = "force-dynamic";

const FILTERS: { show: PickStatus | null; label: string; empty: string }[] = [
  { show: null, label: "All", empty: "Nothing yet. New picks land here." },
  { show: "visible", label: "On the list", empty: "Nothing on the list right now." },
  { show: "pending", label: "Waiting", empty: "Nothing waiting." },
  { show: "hidden", label: "Hidden", empty: "Nothing hidden." },
];

function href(show: PickStatus | null, before?: number) {
  const params = new URLSearchParams();
  if (show) params.set("show", show);
  if (before) params.set("before", String(before));
  const query = params.toString();
  return query ? `/admin?${query}` : "/admin";
}

type Page = { counts: Record<PickStatus, number>; picks: AdminPick[]; next: number | null };

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!(await isAdmin())) {
    return (
      <main className={`warm-scope adm adm-gate ${hand.variable}`} data-sound="none">
        <SignIn ready={Boolean(process.env.ADMIN_KEY)} />
      </main>
    );
  }

  const params = await searchParams;
  const show = isPickStatus(params.show) ? params.show : null;
  const cursor = Number(params.before);
  const before = Number.isSafeInteger(cursor) && cursor > 0 ? cursor : null;

  let page: Page | null = null;
  let problem: string | null = null;
  if (!getDb()) {
    problem = "The database isn’t connected. Set DATABASE_URL, then reload.";
  } else {
    try {
      const [counts, list] = await Promise.all([readCounts(), readPicks(show, before)]);
      page = { counts, ...list };
    } catch (error) {
      console.error("[admin] list failed:", error instanceof Error ? error.message : error);
      problem = "The picks didn’t load. Reload the page to try again.";
    }
  }

  const counts = page?.counts;
  const total = counts ? counts.visible + counts.pending + counts.hidden : 0;
  // Nothing waits unless RECS_MODERATION=hold, so the filter only shows when it can hold something.
  const filters = FILTERS.filter(
    (filter) =>
      filter.show !== "pending" || Boolean(counts?.pending) || process.env.RECS_MODERATION === "hold" || show === "pending"
  );
  const current = FILTERS.find((filter) => filter.show === show) ?? FILTERS[0];

  return (
    <main className={`warm-scope adm ${hand.variable}`} data-sound="none">
      <div className="adm-wrap">
        <header className="adm-head">
          <div>
            <h1 id="admin-title" className="adm-title" tabIndex={-1}>
              Song picks
            </h1>
            <p className="adm-lead">
              What visitors added on the About page, newest first. A change reaches the public list within a minute and
              a half.
            </p>
          </div>
          <div className="adm-head-actions">
            <a className="btn-secondary rec-small-btn" href="/about#songs" target="_blank" rel="noopener noreferrer">
              See the public list
            </a>
            <form action={signOut}>
              <button type="submit" className="btn-secondary rec-small-btn">
                Sign out
              </button>
            </form>
          </div>
        </header>

        {counts && (
          <nav className="adm-filters" aria-label="Which picks to show">
            {filters.map((filter) => (
              <Link
                key={filter.label}
                href={href(filter.show)}
                className="adm-filter"
                aria-current={filter.show === show ? "page" : undefined}
              >
                {filter.label}
                <span className="adm-filter-count">{filter.show ? counts[filter.show] : total}</span>
              </Link>
            ))}
          </nav>
        )}

        {problem && (
          <div className="rec-empty adm-empty" role="alert">
            <p className="rec-empty-text">{problem}</p>
          </div>
        )}

        {page && (
          <>
            <PickList picks={page.picks} canSearch={isSpotifyConfigured()} empty={current.empty} />
            {(page.next !== null || before !== null) && (
              <nav className="adm-pages" aria-label="More picks">
                {before !== null && (
                  <Link className="btn-secondary" href={href(show)}>
                    Back to the newest
                  </Link>
                )}
                {page.next !== null && (
                  <Link className="btn-secondary" href={href(show, page.next)}>
                    Older picks
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </main>
  );
}
