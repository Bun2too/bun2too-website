import Link from "next/link";
import StructuredData from "@/components/StructuredData";
import AuditLegalNav from "@/components/AuditLegalNav";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { audit } from "@/lib/audit";

export const metadata = pageMetadata("/audit/terms");

export default function AuditTermsPage() {
  return (
    <main
      id="main-content"
      className="section shell prose legal-page audit-body"
    >
      <StructuredData data={pageSchema("/audit/terms")} />
      <p className="eyebrow">{audit.name.toUpperCase()}</p>
      <h1 className="page-title">Terms of sale</h1>
      <p>
        These terms apply when you buy the {audit.name}. The{" "}
        <Link href="/terms">website terms</Link> apply to the rest of this site.
      </p>
      <AuditLegalNav />

      <h2>1. Seller</h2>
      <p>
        {audit.seller}, a {audit.sellerState} corporation (&quot;we&quot;).
        Contact:{" "}
        <a href={`mailto:${audit.supportEmail}`}>{audit.supportEmail}</a>.
      </p>

      <h2>2. Service</h2>
      <p>
        A one-time written review of the public web page at the address you
        enter at checkout, delivered by email as described on the{" "}
        <Link href="/audit">product page</Link>.
      </p>

      <h2>3. Price and payment</h2>
      <p>
        {audit.price} USD, paid in full at checkout through Stripe. Sales tax is
        added where the law requires it. We do not see or store your full card
        details.
      </p>

      <h2>4. Delivery</h2>
      <p>
        We aim to deliver within one business day of payment (Monday to Friday,
        excluding US federal holidays, {audit.timeZone}). If we have not
        delivered within {audit.refundBusinessDays} business days, you may ask
        for a full refund.
      </p>

      <h2>5. What we read</h2>
      <p>
        Only the publicly available page at the address you give us. We follow
        robots.txt and do not log in or bypass access controls. You confirm that
        you may ask for a review of that page.
      </p>

      <h2>6. No guarantee of results</h2>
      <p>
        The report contains suggestions. We do not promise rankings, traffic,
        sales or any other outcome.
      </p>

      <h2>7. AI-generated content</h2>
      <p>
        The review and plan are drafted by an AI model on Bun2too&apos;s own
        computer, then checked against your page by a second AI model (Claude,
        by Anthropic) and by automated tools. No person reviews them before
        delivery. They may contain errors. Check suggestions before you act on
        them.
      </p>

      <h2>8. Refunds</h2>
      <p>
        As set out in the <Link href="/audit/refunds">refund policy</Link>.
      </p>

      <h2>9. Liability</h2>
      <p>
        To the extent the law allows, our total liability for the service is
        limited to the amount you paid for it.
      </p>

      <h2>10. Governing law</h2>
      <p>
        The laws of {audit.sellerState}, without regard to conflict-of-law
        rules, except where mandatory law where you live requires otherwise.
      </p>
    </main>
  );
}
