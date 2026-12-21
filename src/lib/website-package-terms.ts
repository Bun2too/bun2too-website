export type WebsitePackageTermsState =
  | { isDraft: true; effectiveDate: undefined }
  | { isDraft: false; effectiveDate: string };

const paymentLinkKey = "NEXT_PUBLIC_WEBSITE_PACKAGE_PAYMENT_LINK";
const effectiveDateKey = "NEXT_PUBLIC_WEBSITE_PACKAGE_TERMS_EFFECTIVE";

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function createWebsitePackageTermsState(
  paymentLink: string | undefined,
  effectiveDateValue: string | undefined,
): WebsitePackageTermsState {
  const paymentIsConfigured = Boolean(paymentLink?.trim());
  const effectiveDate = effectiveDateValue?.trim() || undefined;

  if (paymentIsConfigured && !effectiveDate) {
    throw new Error(
      `${effectiveDateKey} is required when ${paymentLinkKey} is set (use YYYY-MM-DD).`,
    );
  }
  if (effectiveDate && !isCalendarDate(effectiveDate)) {
    throw new Error(`${effectiveDateKey} must be a valid date in YYYY-MM-DD format.`);
  }

  if (!paymentIsConfigured) return { isDraft: true, effectiveDate: undefined };
  return { isDraft: false, effectiveDate: effectiveDate! };
}

export function getWebsitePackageTermsState(): WebsitePackageTermsState {
  return createWebsitePackageTermsState(
    process.env.NEXT_PUBLIC_WEBSITE_PACKAGE_PAYMENT_LINK,
    process.env.NEXT_PUBLIC_WEBSITE_PACKAGE_TERMS_EFFECTIVE,
  );
}

export function websitePackageTermsDescription(
  state: WebsitePackageTermsState,
): string {
  const start = state.isDraft ? "Draft terms" : "Terms";
  return `${start} of sale, package scope, revisions, and refund policy for Bun2too's five-page website package.`;
}

export function websitePackageTermsNotice(
  state: WebsitePackageTermsState,
): string {
  return state.isDraft
    ? "Draft for review. This is not legal advice. These terms apply to the website launch package; the website terms apply to the rest of bun2too.com."
    : `Effective: ${state.effectiveDate}. These terms apply to the website launch package; the website terms apply to the rest of bun2too.com.`;
}
