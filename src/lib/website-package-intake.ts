import { RequestError } from "./consent";
import { DAY, type SupportStore } from "./support";
import { parseWebsitePackageHeard, parseWebsitePackageSource, type WebsitePackageHeard, type WebsitePackageSource } from "./website-package-attribution";

export const PACKAGE_INTAKE_MAX_BYTES = 24 * 1024;
export const PACKAGE_INTAKE_RETENTION_MS = 90 * DAY;
const consentVersion = "website-package-intake-2026-12-20";

export type PackageIntake = {
  sessionId: string;
  requestId: string;
  contactName: string;
  businessName: string;
  email: string;
  website?: string;
  brief: string;
  consent: true;
  captchaToken: string;
  source?: WebsitePackageSource;
  howDidYouHear?: WebsitePackageHeard;
};

export function parsePackageIntake(value: unknown): PackageIntake | null {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new RequestError(400, "Send a valid website brief.");
  const data = value as Record<string, unknown>;
  if (typeof data.companyWebsite === "string" && data.companyWebsite.trim())
    return null;
  if (data.consent !== true)
    throw new RequestError(400, "Agree to use of your details for this order.");
  const source = parseWebsitePackageSource(data.source);
  const howDidYouHear = parseWebsitePackageHeard(data.howDidYouHear);
  if (data.source !== undefined && !source)
    throw new RequestError(400, "Choose a valid attribution source.");
  if (data.howDidYouHear !== undefined && !howDidYouHear)
    throw new RequestError(400, "Choose a valid answer for how you heard about us.");
  if (
    typeof data.sessionId !== "string" ||
    data.sessionId.length > 255 ||
    !/^cs_(?:test|live)_[A-Za-z0-9]+$/.test(data.sessionId)
  )
    throw new RequestError(
      400,
      "Enter the checkout order reference from this page.",
    );
  if (
    typeof data.requestId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      data.requestId,
    )
  )
    throw new RequestError(400, "Refresh the form and try again.");
  if (
    typeof data.contactName !== "string" ||
    !data.contactName.trim() ||
    data.contactName.length > 100
  )
    throw new RequestError(400, "Enter a contact name up to 100 characters.");
  if (
    typeof data.businessName !== "string" ||
    !data.businessName.trim() ||
    data.businessName.length > 120
  )
    throw new RequestError(400, "Enter a business name up to 120 characters.");
  if (
    typeof data.email !== "string" ||
    data.email.length > 254 ||
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email.trim())
  )
    throw new RequestError(400, "Enter a valid contact email.");
  let website: string | undefined;
  if (data.website !== undefined && data.website !== "") {
    if (typeof data.website !== "string" || data.website.length > 255)
      throw new RequestError(
        400,
        "Enter a website address up to 255 characters.",
      );
    try {
      const parsed = new URL(data.website);
      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        parsed.username ||
        parsed.password
      )
        throw new Error();
      website = parsed.href;
    } catch {
      throw new RequestError(
        400,
        "Enter a valid website address starting with https://.",
      );
    }
  }
  if (
    typeof data.brief !== "string" ||
    data.brief.trim().length < 30 ||
    data.brief.length > 12000
  )
    throw new RequestError(
      400,
      "Describe your business and website in 30 to 12,000 characters.",
    );
  return {
    sessionId: data.sessionId,
    requestId: data.requestId,
    contactName: data.contactName.trim(),
    businessName: data.businessName.trim(),
    email: data.email.trim().toLowerCase(),
    ...(website ? { website } : {}),
    brief: data.brief.trim(),
    consent: true,
    captchaToken:
      typeof data.captchaToken === "string" ? data.captchaToken : "",
    ...(source ? { source } : {}),
    ...(howDidYouHear ? { howDidYouHear } : {}),
  };
}

export async function savePackageIntake(
  store: SupportStore,
  owner: string,
  intake: PackageIntake,
  now = Date.now(),
) {
  const key = `inquiries/website-package/${owner}/${intake.requestId}`;
  const prior = await store.read<{ reference: string }>(key);
  if (prior) return prior.data.reference;
  const reference = `PKG-${intake.requestId.slice(0, 8).toUpperCase()}`;
  const result = await store.write(
    key,
    {
      reference,
      type: "website-package-intake",
      orderReference: intake.sessionId,
      contactName: intake.contactName,
      businessName: intake.businessName,
      email: intake.email,
      website: intake.website,
      brief: intake.brief,
      source: intake.source,
      howDidYouHear: intake.howDidYouHear,
      consent: {
        purpose: "website-package-delivery",
        version: consentVersion,
        givenAt: new Date(now).toISOString(),
      },
      createdAt: new Date(now).toISOString(),
      expiresAt: now + PACKAGE_INTAKE_RETENTION_MS,
      paymentStatus: "not-verified",
      status: "new",
    },
    { onlyIfNew: true },
  );
  if (result.modified) return reference;
  const duplicate = await store.read<{ reference: string }>(key);
  if (!duplicate)
    throw new RequestError(
      503,
      "Your brief could not be saved. Please try again.",
    );
  return duplicate.data.reference;
}
