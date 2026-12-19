import StructuredData from "@/components/StructuredData";
import AuditLegalNav from "@/components/AuditLegalNav";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { audit } from "@/lib/audit";

export const metadata = pageMetadata("/audit/refunds");

export default function AuditRefundsPage() {
  const mail = (
    <a href={`mailto:${audit.supportEmail}`}>{audit.supportEmail}</a>
  );
  return (
    <main
      id="main-content"
      className="section shell prose legal-page audit-body"
    >
      <StructuredData data={pageSchema("/audit/refunds")} />
      <p className="eyebrow">{audit.name.toUpperCase()}</p>
      <h1 className="page-title">Refunds</h1>
      <AuditLegalNav />
      <ul>
        <li>
          <strong>Full refund if we cannot read your page:</strong> robots.txt
          blocks us, the page is not public, it is not a web page, or it has too
          little readable text to review (fewer than 150 words, which often
          means the page loads its content with JavaScript). We refund
          automatically and tell you why.
        </li>
        <li>
          <strong>Full refund if your report is not delivered</strong> within{" "}
          {audit.refundBusinessDays} business days. Ask us at {mail}.
        </li>
        <li>
          <strong>One free re-run</strong> if the report is incomplete or fails
          on a page we can read.
        </li>
        <li>
          Otherwise the service is complete on delivery. If you think the report
          is wrong, write to {mail} within {audit.reviewWindowDays} days and we
          will look at it.
        </li>
      </ul>
      <p>
        Refunds go back to the card you paid with, through Stripe. Your bank may
        take several days to show them.
      </p>
    </main>
  );
}
