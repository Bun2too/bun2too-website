import Link from "next/link";
import InsightUpdates from "./InsightUpdates";
import { getInsights } from "@/lib/insights";
import { connection } from "next/server";
import { PageSize, Pages } from "./InsightsPager";
import {
  archiveAfterDays,
  inView,
  paginate,
  type InsightsQuery,
  type InsightsView,
} from "@/lib/insight-pages";
export default async function InsightsFeed({
  view,
  query,
}: {
  view: InsightsView;
  query: InsightsQuery;
}) {
  await connection();
  let articles: Awaited<ReturnType<typeof getInsights>> = [];
  let unavailable = false;
  try {
    articles = await getInsights();
  } catch {
    unavailable = true;
  }
  const shown = paginate(inView(articles, view), query);
  const archived = inView(articles, "archive").length;
  const featured = view === "latest" && shown.page === 1;
  return (
    <>
      {view === "latest" && (
        <InsightUpdates
          articles={articles.map(({ id, title, published_at }) => ({
            id,
            title,
            published_at,
          }))}
        />
      )}
      {shown.total > 0 && (
        <div className="shell insights-bar">
          <p>
            {shown.first}–{shown.last} of {shown.total}{" "}
            {view === "archive" ? "archived articles" : "articles"}
          </p>
          <PageSize view={view} query={query} />
        </div>
      )}
      <section
        className="shell insights-grid"
        aria-label={
          view === "archive" ? "Archived insights" : "Latest insights"
        }
        data-insights-state={
          unavailable ? "unavailable" : articles.length ? "ready" : "empty"
        }
      >
        {unavailable ? (
          <div role="status" className="insights-empty">
            <h2>Taking a short pause.</h2>
            <p>
              We couldn’t load the articles just now. Please try again shortly.
            </p>
            <a href="/insights">Try again ↗</a>
          </div>
        ) : shown.total === 0 ? (
          <p className="insights-empty">
            {view === "archive"
              ? "Nothing is archived yet."
              : "Our next field note is on its way."}
          </p>
        ) : (
          shown.items.map((article, index) => (
            <article
              className={`insight-card ${featured && index === 0 ? "insight-featured" : ""}`}
              key={article.id}
            >
              <Link
                href={`/insights/${article.id}`}
                className="insight-image"
                tabIndex={-1}
                aria-hidden="true"
              >
                {article.image_url ? (
                  <img
                    src={article.image_url}
                    alt=""
                    loading={index === 0 ? "eager" : "lazy"}
                    width="1536"
                    height="1024"
                  />
                ) : (
                  <span className="insight-placeholder">
                    Ideas.
                    <br />
                    <em>Connected.</em>
                  </span>
                )}
              </Link>
              <div className="insight-copy">
                <p className="eyebrow">
                  {featured && index === 0
                    ? "LATEST PERSPECTIVE"
                    : "FIELD NOTE"}{" "}
                  · {article.reading_minutes} MIN READ
                </p>
                <h2>
                  <Link href={`/insights/${article.id}`}>{article.title}</Link>
                </h2>
                <p>{article.summary}</p>
                <div className="insight-meta">
                  <time dateTime={article.published_at}>
                    {new Date(article.published_at).toLocaleDateString(
                      "en-US",
                      {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "America/Chicago",
                      },
                    )}
                  </time>
                  <Link
                    href={`/insights/${article.id}`}
                    aria-label={`Read ${article.title}`}
                  >
                    Read the story ↗
                  </Link>
                </div>
              </div>
            </article>
          ))
        )}
      </section>
      <div className="shell insights-foot">
        <Pages
          view={view}
          query={query}
          page={shown.page}
          pages={shown.pages}
        />
        {view === "latest" && archived > 0 && (
          <p>
            <Link href="/insights/archive">
              Browse the archive ({archived}) ↗
            </Link>
            <span>Articles more than {archiveAfterDays} days old</span>
          </p>
        )}
      </div>
    </>
  );
}
