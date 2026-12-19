import type { Metadata } from "next";
import AuditLegalNav from "@/components/AuditLegalNav";
import { pageMetadata } from "@/lib/seo";
import { audit } from "@/lib/audit";

export const metadata: Metadata = {
  ...pageMetadata(
    "/audit/thanks",
    "Thank you for your order",
    `Your ${audit.name} is on its way.`,
  ),
  robots: { index: false, follow: false },
};

export default function AuditThanksPage() {
  return (
    <main id="main-content" className="section shell prose legal-page audit-body">
      <p className="eyebrow">{audit.name.toUpperCase()}</p>
      <h1 className="page-title">Thank you. Your order is in.</h1>
      <p>
        Stripe has emailed your receipt. Your report arrives by email from{" "}
        {audit.supportEmail} within one business day ({audit.timeZone}). If it
        is not in your inbox, check your spam folder.
      </p>
      <p>
        If we can&apos;t read your page, we refund you in full and tell you
        why. Questions:{" "}
        <a href={`mailto:${audit.supportEmail}`}>{audit.supportEmail}</a>.
      </p>
      <AuditLegalNav />
    </main>
  );
}
