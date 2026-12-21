import type { Metadata } from "next";
import {
  absoluteUrl,
  indexable,
  isWebsitePackageIndexable,
} from "@/lib/seo";

export const WEBSITE_PACKAGE_TITLE =
  "A five-page website for your business, built in a week";
export const WEBSITE_PACKAGE_DESCRIPTION =
  "Five pages for $995, one payment. Fill in a written brief; Bun2too's AI agents build the site in a week.";
export const WEBSITE_PACKAGE_SHARE_IMAGE_ALT =
  "A five-page website for your business, built in a week. $995, five pages, one payment. Built by Bun2too's AI agents.";
export const WEBSITE_PACKAGE_SHARE_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export function createWebsitePackageMetadata(
  configuredPaymentLink: string | undefined,
  siteIsIndexable: boolean,
): Metadata {
  const routeIndexable = isWebsitePackageIndexable(
    configuredPaymentLink,
    siteIsIndexable,
  );
  const imageUrl = absoluteUrl("/website-package/og");

  return {
    title: WEBSITE_PACKAGE_TITLE,
    description: WEBSITE_PACKAGE_DESCRIPTION,
    alternates: { canonical: "/website-package" },
    robots: { index: routeIndexable, follow: routeIndexable },
    openGraph: {
      type: "website",
      siteName: "Bun2Too",
      locale: "en_US",
      title: WEBSITE_PACKAGE_TITLE,
      description: WEBSITE_PACKAGE_DESCRIPTION,
      url: absoluteUrl("/website-package"),
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: WEBSITE_PACKAGE_SHARE_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: WEBSITE_PACKAGE_TITLE,
      description: WEBSITE_PACKAGE_DESCRIPTION,
      images: [{ url: imageUrl, alt: WEBSITE_PACKAGE_SHARE_IMAGE_ALT }],
    },
  };
}

export function getWebsitePackageMetadata(): Metadata {
  return createWebsitePackageMetadata(
    process.env.NEXT_PUBLIC_WEBSITE_PACKAGE_PAYMENT_LINK?.trim(),
    indexable,
  );
}

export function createWebsitePackagePrivateMetadata(
  title: string,
  description: string,
  pathname: string,
): Metadata {
  const imageUrl = absoluteUrl("/website-package/og");
  return {
    title,
    description,
    alternates: { canonical: pathname },
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: "Bun2Too",
      locale: "en_US",
      title,
      description,
      url: absoluteUrl(pathname),
      images: [
        {
          url: imageUrl,
          width: WEBSITE_PACKAGE_SHARE_IMAGE_SIZE.width,
          height: WEBSITE_PACKAGE_SHARE_IMAGE_SIZE.height,
          alt: WEBSITE_PACKAGE_SHARE_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: imageUrl, alt: WEBSITE_PACKAGE_SHARE_IMAGE_ALT }],
    },
  };
}
