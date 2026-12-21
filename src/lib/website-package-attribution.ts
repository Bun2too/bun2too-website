export const WEBSITE_PACKAGE_SOURCE_KEY = "website-package-source";
export const WEBSITE_PACKAGE_SOURCES = [
  "fb-p1",
  "fb-p2",
  "fb-p3",
  "fb-p4",
  "fb-p5",
] as const;
export type WebsitePackageSource = (typeof WEBSITE_PACKAGE_SOURCES)[number];

export const WEBSITE_PACKAGE_HEARD_OPTIONS = [
  "facebook",
  "search",
  "someone_told_me",
  "other",
  "prefer_not_to_say",
] as const;
export type WebsitePackageHeard = (typeof WEBSITE_PACKAGE_HEARD_OPTIONS)[number];

export function parseWebsitePackageSource(
  value: unknown,
): WebsitePackageSource | undefined {
  return typeof value === "string" &&
    WEBSITE_PACKAGE_SOURCES.includes(value as WebsitePackageSource)
    ? (value as WebsitePackageSource)
    : undefined;
}

export function parseWebsitePackageHeard(
  value: unknown,
): WebsitePackageHeard | undefined {
  return typeof value === "string" &&
    WEBSITE_PACKAGE_HEARD_OPTIONS.includes(value as WebsitePackageHeard)
    ? (value as WebsitePackageHeard)
    : undefined;
}

export function captureWebsitePackageSource(
  search: string,
  storage: Pick<Storage, "setItem" | "removeItem">,
): WebsitePackageSource | undefined {
  const params = new URLSearchParams(search);
  const values = params.getAll("src");
  const source = values.length === 1 ? parseWebsitePackageSource(values[0]) : undefined;
  try {
    if (source) storage.setItem(WEBSITE_PACKAGE_SOURCE_KEY, source);
    else storage.removeItem(WEBSITE_PACKAGE_SOURCE_KEY);
  } catch {
    // Storage can be disabled; attribution is optional and the page still works.
  }
  return source;
}

export function readWebsitePackageSource(
  storage: Pick<Storage, "getItem">,
): WebsitePackageSource | undefined {
  try {
    return parseWebsitePackageSource(storage.getItem(WEBSITE_PACKAGE_SOURCE_KEY));
  } catch {
    return undefined;
  }
}

export function clearWebsitePackageSource(
  storage: Pick<Storage, "removeItem">,
): void {
  try {
    storage.removeItem(WEBSITE_PACKAGE_SOURCE_KEY);
  } catch {
    // Best effort after successful intake.
  }
}
