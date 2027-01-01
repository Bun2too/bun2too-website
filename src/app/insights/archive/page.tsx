import type { Metadata } from "next";
import Link from "next/link";
import InsightsFeed from "@/components/InsightsFeed";
import { archiveAfterDays, pageHref, readQuery } from "@/lib/insight-pages";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

type Props = { searchParams: Promise<Record<string, string | string[]>> };

export async function generateMetadata({
  searchParams,
}: Props): Promise<Metadata> {
  const { page, per } = readQuery(await searchParams);
  return {
    ...pageMetadata(
      "/insights/archive",
      "Insights archive | Bun2Too",
      "Earlier Bun2Too field notes on AI, software engineering and customer technology.",
    ),
    alternates: {
      canonical: absoluteUrl(pageHref("archive", { page, per })),
    },
  };
}
export default async function ArchivePage({ searchParams }: Props) {
  return (
    <main id="main-content" className="insights-page">
      <section className="shell insights-heading">
        <p className="eyebrow">BUN2TOO / ARCHIVE</p>
        <div className="insights-heading-grid">
          <h1>Earlier notes.</h1>
          <p>
            Field notes more than {archiveAfterDays} days old.{" "}
            <Link href="/insights">See the latest ↗</Link>
          </p>
        </div>
      </section>
      <InsightsFeed view="archive" query={readQuery(await searchParams)} />
    </main>
  );
}
