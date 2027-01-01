import ContentPage from "@/components/ContentPage";
import { cmsMetadata } from "@/lib/cms-seo";
import { pageHref, readQuery } from "@/lib/insight-pages";
type Props = { searchParams: Promise<Record<string, string | string[]>> };
export const revalidate = 60;
export async function generateMetadata({ searchParams }: Props) {
  const metadata = await cmsMetadata("/insights");
  return {
    ...metadata,
    alternates: {
      canonical: pageHref("latest", readQuery(await searchParams)),
      types: {
        "application/rss+xml": "/insights/feed.xml",
        "application/atom+xml": "/insights/feed.atom",
      },
    },
  };
}
export default async function Page({ searchParams }: Props) {
  return (
    <ContentPage
      path="/insights"
      insightsQuery={readQuery(await searchParams)}
    />
  );
}
