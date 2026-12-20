import Link from "next/link";
import StructuredData from "@/components/StructuredData";
import AuditLegalNav from "@/components/AuditLegalNav";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { audit } from "@/lib/audit";

export const metadata = pageMetadata("/audit/privacy");

export default function AuditPrivacyPage() {
  const mail = (
    <a href={`mailto:${audit.supportEmail}`}>{audit.supportEmail}</a>
  );
  return (
    <main
      id="main-content"
      className="section shell prose legal-page audit-body"
    >
      <StructuredData data={pageSchema("/audit/privacy")} />
      <p className="eyebrow">{audit.name.toUpperCase()}</p>
      <h1 className="page-title">Audit privacy notice</h1>
      <p>
        This notice covers the {audit.name}. The site-wide{" "}
        <Link href="/privacy">privacy notice</Link> covers the rest of this
        site.
      </p>
      <AuditLegalNav />

      <h2>What we collect</h2>
      <p>
        Your name and email from checkout, the website address you enter, the
        public page we read at that address, and the report we produce. Stripe
        processes your payment; we receive the payment status, not your full
        card number.
      </p>

      <h2>Why</h2>
      <p>
        To produce and deliver your report, to send your receipt, and to handle
        refunds and support.
      </p>

      <h2>Who processes it for us</h2>
      <ul>
        <li>Stripe, for payments.</li>
        <li>
          An AI model that runs on Bun2too&apos;s own computer drafts the
          review.
        </li>
        <li>
          Anthropic (Claude), which checks the draft against your page before it
          is sent. It receives your page&apos;s public text and the draft
          report, not your email address or payment details.
        </li>
        <li>An email delivery service, to send the report.</li>
      </ul>
      <p>We do not sell personal data.</p>

      <h2>Retention</h2>
      <p>
        We delete the page content we read and the report {audit.retentionDays}{" "}
        days after delivery. We keep payment records as long as tax law
        requires.
      </p>

      <h2>Marketing</h2>
      <p>Buying the audit does not add you to a mailing list.</p>

      <h2>Your choices</h2>
      <p>
        Ask us at {mail} to see or delete your data. We answer within 30 days.
      </p>
    </main>
  );
}
