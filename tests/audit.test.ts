import assert from "node:assert/strict";
import { test } from "node:test";
import { auditPaymentLink } from "../src/lib/audit";
import { publicPages } from "../src/lib/seo";

test("the audit buy button only accepts a Stripe Payment Link", () => {
  assert.equal(
    auditPaymentLink(" https://buy.stripe.com/test_abc123 "),
    "https://buy.stripe.com/test_abc123",
  );
  for (const value of [
    undefined,
    "",
    "http://buy.stripe.com/abc",
    "https://evil.example/buy.stripe.com/abc",
    "javascript:alert(1)",
    "https://buy.stripe.com/abc def",
  ])
    assert.equal(auditPaymentLink(value), "");
});

test("audit sales and policy pages are discoverable, the thank-you page is not", () => {
  const paths = publicPages.map((page) => page.path as string);
  for (const path of ["/audit", "/audit/terms", "/audit/refunds", "/audit/privacy"])
    assert.ok(paths.includes(path), path);
  assert.ok(!paths.includes("/audit/thanks"));
});
