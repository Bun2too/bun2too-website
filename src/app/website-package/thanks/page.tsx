import type { Metadata } from "next";
import { createWebsitePackagePrivateMetadata } from "@/lib/website-package-metadata";
import IntakeForm from "./intake-form";

export const metadata: Metadata = createWebsitePackagePrivateMetadata(
  "Website package written brief",
  "Complete the written brief for your website package. The order desk checks the reference with Stripe before work starts.",
  "/website-package/thanks",
);

export default async function WebsitePackageThanksPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const params = await searchParams;
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0] || ""
    : params.session_id || "";
  return (
    <main id="main-content" className="shell package-terms">
      <p className="package-eyebrow">Website launch package</p>
      <h1>Next, tell us about your website.</h1>
      <p>
        The order reference below came from the checkout return URL. It does not
        confirm payment. The order desk checks each reference with Stripe before
        work starts.
      </p>
      <IntakeForm sessionId={sessionId} />
    </main>
  );
}
