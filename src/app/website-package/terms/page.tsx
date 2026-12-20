import type { Metadata } from "next";
import { createWebsitePackagePrivateMetadata } from "@/lib/website-package-metadata";
import {
  getWebsitePackageTermsState,
  websitePackageTermsDescription,
  websitePackageTermsNotice,
} from "@/lib/website-package-terms";

const termsState = getWebsitePackageTermsState();
const termsDescription = websitePackageTermsDescription(termsState);

export const metadata: Metadata = createWebsitePackagePrivateMetadata(
  "Website package terms and refund policy",
  termsDescription,
  "/website-package/terms",
);

export default function WebsitePackageTermsPage() {
  return (
    <main id="main-content" className="shell package-terms">
      <p className="package-eyebrow">Website launch package</p>
      <h1>Terms of sale and refund policy</h1>
      <p
        className={
          termsState.isDraft ? "package-draft-note" : "package-effective-date"
        }
      >
        {websitePackageTermsNotice(termsState)}
      </p>

      <h2>Terms of sale</h2>
      <ol className="package-terms-list">
        <li>
          <strong>Seller.</strong> Bun2too, Inc., a Texas corporation. Contact:{" "}
          <a href="mailto:support@bun2too.com">support@bun2too.com</a>.
        </li>
        <li>
          <strong>Service.</strong> The package includes five pages (Home,
          Services, About, Contact, and Privacy &amp; Cookies), basic search
          setup, an automated accessibility scan, a cookie and privacy notice
          based on text you approve, one form prepared for a provider you
          choose, and a handover pack. Booking, payments, shops, extra pages,
          custom backends and other integrations are excluded from the $995
          package. After handover, one standard extra page costs $149, ordered
          and paid for separately. It follows the delivered site’s design and
          uses facts and assets you supply with clear rights. It adds no new
          feature or integration, includes one written revision, and is a
          separate order under these terms. The delivered files are yours to
          host in your own account. The form is connected and tested live only
          after you choose a provider and give us the required setup through an
          approved, secure method; otherwise the handover includes form-ready
          markup and setup notes.
        </li>
        <li>
          <strong>Price and payment.</strong> $995 USD, paid in full through
          Stripe. Sales tax is added where required. We do not see or store your
          full card details.
        </li>
        <li>
          <strong>Your brief and materials.</strong> You provide accurate facts,
          text, logos and images and confirm you have rights to use them. We do
          not invent facts about your business or create or imply
          certifications, endorsements, customer counts or results you have not
          supported. We may omit claims or assets where accuracy, evidence or
          permission is unclear. We do not use another business’s logo or photos
          without documented permission. We use assets you own or are licensed
          to use, or an original text or design treatment.
        </li>
        <li>
          <strong>Delivery.</strong> We aim to send a private preview within
          three business days of a complete brief and finish within five
          business days. Business days are Monday through Friday, US Central
          time, excluding US federal holidays. Your review time adds to these
          times. If we miss the three-day preview time for reasons on our side,
          you may ask for a full refund.
        </li>
        <li>
          <strong>Revisions.</strong> Two rounds are included. Each round is one
          consolidated written list of specific, in-scope text or design
          changes. Out-of-scope requests do not use a round. If feedback is too
          vague to act on, we ask one written clarifying question; the
          one-business-day revision clock starts when we have a specific,
          in-scope list. Work beyond the scope or beyond two rounds needs a
          separate written agreement and is not started under this order.
        </li>
        <li>
          <strong>Acceptance and ownership.</strong> When you approve the final
          preview, or 14 days after it is sent with no reply, we send the
          handover pack. On full payment you own the site files we made;
          third-party components remain under their licences. We will not show
          your site as a sample without written permission.
        </li>
        <li>
          <strong>AI-made work.</strong> Bun2too’s AI agents write, check and
          prepare the site using automated tools. No person reviews it before
          you see it. You review each preview and decide in writing whether it
          is acceptable. Bun2too does not publish the site for you; you decide
          whether and where to publish the files. Check the content before
          publishing.
        </li>
        <li>
          <strong>No guarantee of results.</strong> We do not promise traffic,
          rankings, inquiries, sales or legal compliance. The accessibility scan
          is not a certification.
        </li>
        <li>
          <strong>Your legal text.</strong> Privacy and cookie text is a
          starting point based on what you tell us, not legal advice. You decide
          what your site says.
        </li>
        <li>
          <strong>Fixes.</strong> Defects in our delivery reported within 14
          days of handover are fixed free.
        </li>
        <li>
          <strong>Refunds.</strong> The refund table below applies. Third-party
          purchases you make (domain, hosting or other services) are outside our
          refunds.
        </li>
        <li>
          <strong>Liability.</strong> To the extent the law allows, total
          liability for this service is limited to the amount you paid.
        </li>
        <li>
          <strong>Governing law.</strong> Texas law applies, without regard to
          conflict-of-law rules, except where mandatory law where you live
          requires otherwise.
        </li>
      </ol>

      <h2>Refund policy</h2>
      <div className="package-table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">When you ask</th>
              <th scope="col">What you get back</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Before we send your first preview</td>
              <td>100%</td>
            </tr>
            <tr>
              <td>We miss the three-business-day preview time on our side</td>
              <td>100%</td>
            </tr>
            <tr>
              <td>
                After the second revision round, if the site still materially
                misses the written scope (ask within five business days of the
                final preview)
              </td>
              <td>100%</td>
            </tr>
            <tr>
              <td>
                After the first preview, before handover, for any other reason
              </td>
              <td>50%</td>
            </tr>
            <tr>
              <td>After handover</td>
              <td>No refund. Defects are fixed free for 14 days.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul>
        <li>
          Percentages apply to the $995 package price. Any sales tax on the
          refunded part is refunded with it. A 50% refund is $497.50 of the
          package price.
        </li>
        <li>
          No processing fee is deducted from your refund; Bun2too pays it.
        </li>
        <li>
          Refunds go to the original card through Stripe within one business day
          of your request. We confirm the exact amount and Stripe status in
          writing. Stripe says a refund usually appears on your statement about
          5–10 business days after it is issued, depending on your bank. See{" "}
          <a href="https://support.stripe.com/questions/how-to-refund-a-customer">
            Stripe’s refund timing guidance
          </a>
          .
        </li>
        <li>
          Ask at <a href="mailto:support@bun2too.com">support@bun2too.com</a>.
        </li>
      </ul>
      <a className="package-terms-link" href="/website-package">
        Back to the package
      </a>
    </main>
  );
}
