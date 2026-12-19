// Website content audit: one shared source for the sales page, its legal pages and the thank-you page.
// The Stripe Payment Link is public by design but is supplied per environment, never committed.
const PAYMENT_LINK_PREFIX = "https://buy.stripe.com/";

export function auditPaymentLink(value = process.env.NEXT_PUBLIC_AUDIT_PAYMENT_LINK) {
  const link = (value || "").trim();
  return link.startsWith(PAYMENT_LINK_PREFIX) && !/\s/.test(link) ? link : "";
}

export const audit = {
  name: "Website content audit",
  price: "$149",
  seller: "Bun2too, Inc.",
  sellerState: "Texas",
  supportEmail: "support@bun2too.com",
  timeZone: "US Central time",
  refundBusinessDays: 3,
  retentionDays: 90,
  reviewWindowDays: 14,
} as const;

export const auditLegalLinks = [
  { href: "/audit/terms", label: "Terms of sale" },
  { href: "/audit/refunds", label: "Refunds" },
  { href: "/audit/privacy", label: "Audit privacy notice" },
] as const;
