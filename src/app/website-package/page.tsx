import type { Metadata } from "next";
import { indexable, isWebsitePackageIndexable } from "@/lib/seo";

const paymentLink =
  process.env.NEXT_PUBLIC_WEBSITE_PACKAGE_PAYMENT_LINK?.trim();
export function generateMetadata(): Metadata {
  const routeIndexable = isWebsitePackageIndexable(paymentLink, indexable);
  return {
    title: "Five-page website package",
    description: "A fixed-scope website package, built by Bun2too AI agents.",
    alternates: { canonical: "/website-package" },
    robots: { index: routeIndexable, follow: routeIndexable },
  };
}

export default function WebsitePackagePage() {
  return (
    <main id="main-content" className="shell package-page">
      <section className="package-hero" aria-labelledby="package-title">
        <p className="package-eyebrow">A fixed-scope website launch</p>
        <h1 id="package-title">
          A clear website for your business, built in a week.
        </h1>
        <p className="package-lede">
          Five pages, a written brief and two rounds of written revisions. No
          calls or meetings.
        </p>
        <p className="package-price">
          $995 <span>one payment</span>
        </p>
        <a className="package-terms-link" href="/website-package/terms">
          Read the package terms and refund policy
        </a>
        {paymentLink ? (
          <a className="package-buy" href={paymentLink}>
            Buy the website package
          </a>
        ) : (
          <button className="package-buy" type="button" disabled>
            Not yet available
          </button>
        )}
        <p className="package-ai-note">
          Built by AI agents. No person reviews the work before you see it. You
          review each preview and decide whether to publish the files.
        </p>
      </section>

      <section className="package-section" aria-labelledby="included-title">
        <div>
          <p className="package-eyebrow">The deliverable</p>
          <h2 id="included-title">Five useful pages, ready to hand over.</h2>
        </div>
        <ul className="package-page-list">
          <li>
            <strong>Home</strong>
            <span>A direct introduction to your business and services.</span>
          </li>
          <li>
            <strong>Services</strong>
            <span>What you offer, organized from the facts you provide.</span>
          </li>
          <li>
            <strong>About</strong>
            <span>Your story and working approach, in your own terms.</span>
          </li>
          <li>
            <strong>Contact</strong>
            <span>A form-ready contact page and setup notes.</span>
          </li>
          <li>
            <strong>Privacy &amp; Cookies</strong>
            <span>A starting draft based on details you approve.</span>
          </li>
        </ul>
      </section>

      <section className="package-details" aria-label="Package details">
        <article>
          <h2>Included</h2>
          <ul>
            <li>Responsive layout for phones, tablets and desktop.</li>
            <li>Page titles, descriptions, sitemap and robots.txt.</li>
            <li>
              Automated accessibility scan and one contact form prepared for
              your chosen provider.
            </li>
            <li>Two rounds of written, in-scope revisions.</li>
            <li>
              Source files and a handover guide for hosting in your account.
            </li>
          </ul>
        </article>
        <article>
          <h2>Not included</h2>
          <ul>
            <li>
              Booking, payments, shops, member logins or custom integrations.
            </li>
            <li>
              Logo design, photography, legal advice or unsupported business
              claims.
            </li>
            <li>
              Hosting fees, domain registration, ongoing care or a promise of
              traffic, rankings or sales.
            </li>
          </ul>
        </article>
      </section>

      <section className="package-aftercare" aria-labelledby="aftercare-title">
        <div>
          <p className="package-eyebrow">After handover</p>
          <h2 id="aftercare-title">Need one more page?</h2>
          <p>
            Add one standard page that follows the delivered site’s design for
            $149. It uses your supplied facts and assets and does not include a
            new feature or integration.
          </p>
        </div>
        <p className="package-add-on-price">
          $149 <span>one time</span>
        </p>
      </section>

      <section className="package-next" aria-labelledby="next-title">
        <h2 id="next-title">How it works</h2>
        <ol>
          <li>
            <strong>Pay and tell us about your business.</strong> Complete the
            written brief after checkout.
          </li>
          <li>
            <strong>Review a private preview.</strong> We aim to send it within
            three business days of a complete brief.
          </li>
          <li>
            <strong>Send written changes.</strong> Two consolidated rounds are
            included.
          </li>
          <li>
            <strong>Take the files and host them.</strong> We send the handover
            pack; you choose whether and where to publish.
          </li>
        </ol>
      </section>
    </main>
  );
}
