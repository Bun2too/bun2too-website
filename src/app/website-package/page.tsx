import type { Metadata } from "next";
import { getWebsitePackageMetadata } from "@/lib/website-package-metadata";

const paymentLink =
  process.env.NEXT_PUBLIC_WEBSITE_PACKAGE_PAYMENT_LINK?.trim();

export function generateMetadata(): Metadata {
  return getWebsitePackageMetadata();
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
              Automated WCAG 2.1 A/AA accessibility scan with zero axe
              violations at handover. This is not a legal compliance
              certificate.
            </li>
            <li>
              One contact form prepared for a free form service in your name. It
              is connected and tested after you choose the provider and complete
              its setup.
            </li>
            <li>Analytics hookup when you provide your analytics ID.</li>
            <li>Two rounds of written, in-scope revisions.</li>
            <li>
              Source files and a handover guide to host for free in your own
              account. No lock-in.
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

      <section className="package-samples" aria-labelledby="samples-title">
        <div className="package-samples-intro">
          <p className="package-eyebrow">Optional examples</p>
          <h2 id="samples-title">Sample sites</h2>
          <p>
            Fictional sample businesses, built by Bun2too&apos;s AI agents from
            written briefs. Not client work.
          </p>
        </div>
        <div className="package-samples-grid">
          <article className="package-sample-card">
            <img
              src="/website-package/samples/cedarline.webp"
              width={720}
              height={405}
              loading="lazy"
              alt="Home page preview for Cedarline Painting Co., a fictional painting business"
            />
            <div>
              <h3>Cedarline Painting Co.</h3>
              <p className="package-sample-type">Home-services painting</p>
              <p>
                The brief covers interior rooms, trim, small exterior projects
                and calls for free estimates.
              </p>
              <p className="package-sample-disclosure">
                Fictional sample businesses, built by Bun2too&apos;s AI agents
                from written briefs. Not client work.
              </p>
            </div>
          </article>
          <article className="package-sample-card">
            <img
              src="/website-package/samples/stillwater.webp"
              width={720}
              height={405}
              loading="lazy"
              alt="Home page preview for Stillwater Movement Studio, a fictional movement class studio"
            />
            <div>
              <h3>Stillwater Movement Studio</h3>
              <p className="package-sample-type">Movement studio</p>
              <p>
                The brief describes class formats, what to bring and a general
                weekly schedule.
              </p>
              <p className="package-sample-disclosure">
                Fictional sample businesses, built by Bun2too&apos;s AI agents
                from written briefs. Not client work.
              </p>
            </div>
          </article>
          <article className="package-sample-card">
            <img
              src="/website-package/samples/copperline.webp"
              width={720}
              height={405}
              loading="lazy"
              alt="Home page preview for Copperline Instrument Care, a fictional instrument service business"
            />
            <div>
              <h3>Copperline Instrument Care</h3>
              <p className="package-sample-type">Instrument services</p>
              <p>
                The brief covers probe calibration, gauge verification and an
                instrument inventory worksheet.
              </p>
              <p className="package-sample-disclosure">
                Fictional sample businesses, built by Bun2too&apos;s AI agents
                from written briefs. Not client work.
              </p>
            </div>
          </article>
          <article className="package-sample-card">
            <img
              src="/website-package/samples/pineglass.webp"
              width={720}
              height={405}
              loading="lazy"
              alt="Home page preview for Pineglass Batch Support, a fictional packaging support business"
            />
            <div>
              <h3>Pineglass Batch Support</h3>
              <p className="package-sample-type">Packaging support</p>
              <p>
                The brief covers packaging inventory worksheets, line
                observations and short-run kitting instructions.
              </p>
              <p className="package-sample-disclosure">
                Fictional sample businesses, built by Bun2too&apos;s AI agents
                from written briefs. Not client work.
              </p>
            </div>
          </article>
        </div>
        <p className="package-samples-buy">
          {paymentLink ? (
            <a className="package-buy" href={paymentLink}>
              Buy the website package
            </a>
          ) : (
            <button className="package-buy" type="button" disabled>
              Not yet available
            </button>
          )}
        </p>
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
            included. We return each set of changes within one business day.
          </li>
          <li>
            <strong>Take the files and host them.</strong> We send the handover
            pack; you choose whether and where to publish.
          </li>
        </ol>
        <p className="package-timeline-note">
          Most sites are done within five business days of a complete brief.
          Your reply times add to this.
        </p>
      </section>

      <section className="package-refunds" aria-labelledby="refunds-title">
        <h2 id="refunds-title">Refunds, in short</h2>
        <ul>
          <li>Before your first preview: a full refund.</li>
          <li>
            If the site still misses the written scope after both revision
            rounds: a full refund. Ask within five business days of the final
            preview.
          </li>
          <li>
            After the first preview and before handover, for any other reason:
            50% back.
          </li>
          <li>
            After handover: no refund; defects are fixed free for 14 days.
          </li>
          <li>
            If we miss the three-business-day preview time on our side: a full
            refund on request.
          </li>
        </ul>
        <a className="package-terms-link" href="/website-package/terms">
          Read the full terms and refund policy
        </a>
      </section>

      <section className="package-questions" aria-labelledby="questions-title">
        <h2 id="questions-title">Questions before you buy?</h2>
        <p>
          Write to <a href="mailto:support@bun2too.com">support@bun2too.com</a>.
          Bun2too’s AI assistant answers in writing, usually within one business
          day.
        </p>
      </section>
    </main>
  );
}
