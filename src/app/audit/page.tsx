import Link from "next/link";
import StructuredData from "@/components/StructuredData";
import AuditLegalNav from "@/components/AuditLegalNav";
import { pageMetadata, pageSchema } from "@/lib/seo";
import { audit, auditPaymentLink } from "@/lib/audit";

export const metadata = pageMetadata("/audit");

const faqs = [
  {
    q: "Which page do you read?",
    a: "The one public page at the address you enter at checkout. If your site has several pages, enter the one that matters most, such as your home page or a service page.",
  },
  {
    q: "Do you change my site?",
    a: "No. We only read the public page. We do not log in, fill in forms or bypass any access control.",
  },
  {
    q: "Can I get a re-run?",
    a: "Yes, once, if the report is incomplete or fails on a page we can read.",
  },
  {
    q: "Will this raise my rankings or traffic?",
    a: "We can't promise that. The report gives suggestions for you to act on.",
  },
  {
    q: "Who sees my report?",
    a: "You, and the services that help us take payment and deliver it (see the audit privacy notice). We don't publish your report.",
  },
];

export default function AuditPage() {
  const paymentLink = auditPaymentLink();
  return (
    <main id="main-content">
      <StructuredData data={pageSchema("/audit")} />
      <section className="page-header shell">
        <p className="eyebrow">
          {audit.name.toUpperCase()} · {audit.price}
        </p>
        <h1 className="page-title">
          A written review of your page&apos;s content,
          <br />
          <em>within one business day.</em>
        </h1>
        <p className="page-intro">
          Enter your website address at checkout. We read the public page, check
          its title, description, headings and calls to action, find content
          gaps, and write a 30-day content plan for your site.
        </p>
        <div className="audit-buy">
          {paymentLink ? (
            <a className="button button-lime" href={paymentLink}>
              Buy the audit, {audit.price}
            </a>
          ) : (
            <p className="audit-unavailable">
              Checkout is not open in this environment. Write to{" "}
              <a href={`mailto:${audit.supportEmail}`}>{audit.supportEmail}</a>.
            </p>
          )}
          <p className="audit-buy-note">
            One payment, no subscription. Secure checkout by Stripe.
          </p>
        </div>
      </section>

      <section className="section shell prose legal-page audit-body">
        <h2>What you get</h2>
        <ul>
          <li>
            A check of the page we read: page title, meta description, canonical
            link, headings, and an estimated word count.
          </li>
          <li>
            A written review of your headline and calls to action: what is
            clear, what is weak, and suggested rewrites.
          </li>
          <li>
            Content gaps: topics and questions your page does not answer yet.
          </li>
          <li>A 30-day content plan written for your site, week by week.</li>
          <li>
            A list of the social profiles your page links to. They are listed,
            not analysed.
          </li>
        </ul>

        <h2>How it works</h2>
        <ol>
          <li>Pay {audit.price} once and enter your website address.</li>
          <li>
            We read your public page only. We follow your site&apos;s
            robots.txt, we do not log in, and we read slowly.
          </li>
          <li>
            Within one business day ({audit.timeZone}), your report arrives by
            email from {audit.supportEmail}.
          </li>
        </ol>

        <h2>If we can&apos;t read your page</h2>
        <p>
          If robots.txt blocks us, the page isn&apos;t public, it isn&apos;t a
          web page, or it has too little readable text to review (fewer than 150
          words, which often means the page loads its content with JavaScript),
          we refund you in full and tell you why. See{" "}
          <Link href="/audit/refunds">Refunds</Link>.
        </p>

        <h2>How the report is made</h2>
        <p>
          Bun2too&apos;s automated tools read your page, and an AI model that
          runs on Bun2too&apos;s own computer drafts the review and the plan.
          Before the report is sent, a second AI model, Claude by Anthropic,
          checks the draft against your public page and may improve its wording
          and suggested rewrites. It does not add facts that are not on your
          page. Automated checks also confirm the report is complete and that
          every quote from your page is really on it. No person reviews it. The
          report gives suggestions, not guaranteed results.
        </p>

        <h2>Questions</h2>
        <dl className="audit-faq">
          {faqs.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>

        <p>
          Sold by {audit.seller} Questions before you buy:{" "}
          <a href={`mailto:${audit.supportEmail}`}>{audit.supportEmail}</a>.
        </p>
        <AuditLegalNav />
      </section>
    </main>
  );
}
