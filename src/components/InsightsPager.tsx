import Link from "next/link";
import {
  pageHref,
  pageNumbers,
  pageSizes,
  type InsightsQuery,
  type InsightsView,
} from "@/lib/insight-pages";

/** How many cards to show. Plain links, so it works before scripts load. */
export function PageSize({
  view,
  query,
}: {
  view: InsightsView;
  query: InsightsQuery;
}) {
  return (
    <nav className="insights-sizes" aria-label="Articles per page">
      <span aria-hidden="true">Show</span>
      {pageSizes.map((per) => (
        <Link
          key={per}
          href={pageHref(view, { page: 1, per })}
          aria-label={`Show ${per} articles per page`}
          aria-current={per === query.per ? "true" : undefined}
        >
          {per}
        </Link>
      ))}
    </nav>
  );
}

export function Pages({
  view,
  query,
  page,
  pages,
}: {
  view: InsightsView;
  query: InsightsQuery;
  page: number;
  pages: number;
}) {
  if (pages < 2) return null;
  const to = (n: number) => pageHref(view, { page: n, per: query.per });
  return (
    <nav className="insights-pages" aria-label="Article pages">
      {page > 1 && (
        <Link href={to(page - 1)} rel="prev">
          ← Newer
        </Link>
      )}
      <ol>
        {pageNumbers(page, pages).map((n, i) => (
          <li key={n || `gap-${i}`}>
            {n ? (
              <Link
                href={to(n)}
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
              >
                {n}
              </Link>
            ) : (
              <span aria-hidden="true">…</span>
            )}
          </li>
        ))}
      </ol>
      {page < pages && (
        <Link href={to(page + 1)} rel="next">
          Older →
        </Link>
      )}
    </nav>
  );
}
