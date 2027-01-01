import settings from "@/content/insights-settings.json";

export type InsightsView = "latest" | "archive";
export type InsightsQuery = { page: number; per: number };
type Params = Record<string, string | string[] | undefined>;

export const { archiveAfterDays, pageSizes, defaultPageSize } = settings;
const DAY = 86_400_000;

/** Page and page size from the address. Anything unexpected falls back to the defaults. */
export function readQuery(params: Params = {}): InsightsQuery {
  const number = (value: Params[string]) =>
    typeof value === "string" && /^[1-9]\d{0,3}$/.test(value)
      ? Number(value)
      : 0;
  const per = number(params.per);
  return {
    page: number(params.page) || 1,
    per: pageSizes.includes(per) ? per : defaultPageSize,
  };
}

/** An article moves to the archive once it is more than `days` days old. */
export function inView<T extends { published_at: string }>(
  articles: T[],
  view: InsightsView,
  now = Date.now(),
  days = archiveAfterDays,
): T[] {
  const old = (article: T) =>
    now - Date.parse(article.published_at) > days * DAY;
  return articles.filter((article) => old(article) === (view === "archive"));
}

export function paginate<T>(items: T[], { page, per }: InsightsQuery) {
  const pages = Math.max(1, Math.ceil(items.length / per));
  const current = Math.min(page, pages);
  const start = (current - 1) * per;
  return {
    items: items.slice(start, start + per),
    page: current,
    pages,
    total: items.length,
    first: items.length ? start + 1 : 0,
    last: Math.min(start + per, items.length),
  };
}

export function pageHref(view: InsightsView, { page, per }: InsightsQuery) {
  const query = new URLSearchParams();
  if (page > 1) query.set("page", String(page));
  if (per !== defaultPageSize) query.set("per", String(per));
  const text = query.toString();
  return `/insights${view === "archive" ? "/archive" : ""}${text ? `?${text}` : ""}`;
}

/** Page numbers to show, with 0 where numbers are skipped: 1 0 4 5 6 0 12. */
export function pageNumbers(page: number, pages: number): number[] {
  const shown = [
    ...new Set(
      [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages),
    ),
  ].sort((a, b) => a - b);
  return shown.flatMap((n, i) => (i && n - shown[i - 1] > 1 ? [0, n] : [n]));
}
