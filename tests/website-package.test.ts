import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import nodemailer from "nodemailer";
import { renderToStaticMarkup } from "react-dom/server";
import {
  PACKAGE_INTAKE_MAX_BYTES,
  PACKAGE_INTAKE_RETENTION_MS,
  parsePackageIntake,
  savePackageIntake,
  type PackageIntake,
} from "../src/lib/website-package-intake";
import type { SupportStore } from "../src/lib/support";
import { SUPPORT_COOKIE, visitor } from "../src/lib/support";
import { POST as submitPackageIntake } from "../src/app/api/website-package/intake/route";
import { isSitemapPath, isWebsitePackageIndexable } from "../src/lib/seo";
import { metadata as termsMetadata } from "../src/app/website-package/terms/page";
import { metadata as thanksMetadata } from "../src/app/website-package/thanks/page";
import WebsitePackagePage from "../src/app/website-package/page";
import WebsitePackageTermsPage from "../src/app/website-package/terms/page";
import { createWebsitePackageMetadata } from "../src/lib/website-package-metadata";
import {
  GET as packageShareImage,
} from "../src/app/website-package/og/route";
import {
  WEBSITE_PACKAGE_SHARE_IMAGE_ALT,
  WEBSITE_PACKAGE_SHARE_IMAGE_SIZE,
} from "../src/lib/website-package-metadata";
import {
  createWebsitePackageTermsState,
  websitePackageTermsDescription,
  websitePackageTermsNotice,
} from "../src/lib/website-package-terms";
import { captureWebsitePackageSource, clearWebsitePackageSource, parseWebsitePackageHeard, parseWebsitePackageSource, readWebsitePackageSource, WEBSITE_PACKAGE_SOURCE_KEY } from "../src/lib/website-package-attribution";

function input(overrides: Record<string, unknown> = {}) {
  return {
    sessionId: "cs_test_12345678901234567890",
    requestId: randomUUID(),
    contactName: "Example Owner",
    businessName: "Example Business",
    email: "OWNER@EXAMPLE.COM",
    website: "https://example.com",
    brief:
      "We provide a fictional service and need a clear five-page website for local business buyers.",
    consent: true,
    companyWebsite: "",
    captchaToken: "fixture-token",
    source: "fb-p3",
    howDidYouHear: "facebook",
    ...overrides,
  };
}

test("package indexing follows payment-link availability and thanks stays private", () => {
  assert.equal(isWebsitePackageIndexable(undefined, true), false);
  assert.equal(isWebsitePackageIndexable("   ", true), false);
  assert.equal(
    isWebsitePackageIndexable("https://buy.stripe.com/test_fixture", true),
    true,
  );
  assert.equal(
    isWebsitePackageIndexable("https://buy.stripe.com/test_fixture", false),
    false,
  );
  assert.equal(isSitemapPath("/website-package", false), false);
  assert.equal(isSitemapPath("/website-package", true), true);
  assert.equal(isSitemapPath("/website-package/thanks", true), false);
  assert.deepEqual(thanksMetadata.robots, { index: false, follow: false });
  assert.deepEqual(termsMetadata.robots, { index: false, follow: false });
  assert.match(String(termsMetadata.description), /^Draft terms of sale/);
  assert.match(JSON.stringify(termsMetadata), /Draft terms of sale/);
  for (const [metadata, title] of [
    [termsMetadata, "Website package terms and refund policy"],
    [thanksMetadata, "Website package written brief"],
  ] as const) {
    assert.equal(metadata.openGraph?.title, title);
    assert.equal(metadata.twitter?.title, title);
    assert.doesNotMatch(JSON.stringify(metadata), /AI engineering/i);
  }
});

test("package terms stay draft without Buy and become effective only with a valid date", () => {
  const draft = createWebsitePackageTermsState(undefined, undefined);
  assert.deepEqual(draft, { isDraft: true, effectiveDate: undefined });
  assert.equal(
    websitePackageTermsNotice(draft),
    "Draft for review. This is not legal advice. These terms apply to the website launch package; the website terms apply to the rest of bun2too.com.",
  );
  assert.equal(
    websitePackageTermsDescription(draft),
    "Draft terms of sale, package scope, revisions, and refund policy for Bun2too's five-page website package.",
  );

  const live = createWebsitePackageTermsState(
    "https://buy.stripe.com/test_fixture",
    "2026-12-21",
  );
  assert.deepEqual(live, { isDraft: false, effectiveDate: "2026-12-21" });
  assert.equal(
    websitePackageTermsNotice(live),
    "Effective: 2026-12-21. These terms apply to the website launch package; the website terms apply to the rest of bun2too.com.",
  );
  assert.equal(
    websitePackageTermsDescription(live),
    "Terms of sale, package scope, revisions, and refund policy for Bun2too's five-page website package.",
  );
  assert.throws(
    () =>
      createWebsitePackageTermsState(
        "https://buy.stripe.com/test_fixture",
        undefined,
      ),
    /NEXT_PUBLIC_WEBSITE_PACKAGE_TERMS_EFFECTIVE is required when NEXT_PUBLIC_WEBSITE_PACKAGE_PAYMENT_LINK is set/,
  );
  assert.throws(
    () => createWebsitePackageTermsState(undefined, "2026-02-30"),
    /must be a valid date in YYYY-MM-DD format/,
  );
});

test("package social metadata is route-specific and follows indexability", () => {
  const hidden = createWebsitePackageMetadata(undefined, true);
  const visible = createWebsitePackageMetadata(
    "https://buy.stripe.com/test_fixture",
    true,
  );
  const globallyHidden = createWebsitePackageMetadata(
    "https://buy.stripe.com/test_fixture",
    false,
  );

  assert.equal(hidden.robots?.index, false);
  assert.equal(visible.robots?.index, true);
  assert.equal(globallyHidden.robots?.index, false);
  assert.equal(
    visible.openGraph?.title,
    "A five-page website for your business, built in a week",
  );
  assert.equal(visible.openGraph?.url, "https://bun2too.com/website-package");
  assert.doesNotMatch(JSON.stringify(visible), /AI engineering/i);
  assert.equal(visible.twitter?.card, "summary_large_image");
  assert.equal(visible.openGraph?.images?.[0].width, 1200);
  assert.equal(visible.openGraph?.images?.[0].height, 630);
  assert.equal(visible.openGraph?.images?.[0].alt, WEBSITE_PACKAGE_SHARE_IMAGE_ALT);
  assert.deepEqual(WEBSITE_PACKAGE_SHARE_IMAGE_SIZE, { width: 1200, height: 630 });
});

test("package social image route returns a 1200 by 630 PNG", async () => {
  const response = await packageShareImage();
  assert.match(response.headers.get("content-type") ?? "", /image\/png/);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(bytes.readUInt32BE(16), 1200);
  assert.equal(bytes.readUInt32BE(20), 630);
});

test("package page includes the approved timeline, delivery scope, refund summary and support line", () => {
  const html = renderToStaticMarkup(WebsitePackagePage());
  for (const copy of [
    "Automated WCAG 2.1 A/AA accessibility scan with zero axe violations at handover.",
    "This is not a legal compliance certificate.",
    "form service in your name.",
    "connected and tested after you choose the provider and complete its setup.",
    "Analytics hookup when you provide your analytics ID.",
    "within one business day",
    "within five business days of a complete brief",
    "Your reply times add to this.",
    "host for free in your own account. No lock-in.",
    "support@bun2too.com",
    "usually within one business day",
    "Before your first preview: a full refund.",
    "for any other reason: 50% back.",
  ])
    assert.ok(html.includes(copy), `expected package copy: ${copy}`);
  const gallery = html.indexOf("Sample sites");
  const buy = html.indexOf("Not yet available");
  assert.ok(gallery > html.indexOf("Not included"));
  assert.ok(buy > gallery);
  assert.equal(
    (
      html.match(
        /Fictional sample businesses, built by Bun2too&#x27;s AI agents from written briefs\. Not client work\./g,
      ) ?? []
    ).length,
    1,
  );
  assert.equal((html.match(/Fictional sample, not client work\./g) ?? []).length, 4);
  assert.match(html, />Examples<\/p>/);
  assert.equal((html.match(/loading="lazy"/g) ?? []).length, 4);
  assert.equal((html.match(/width="720" height="405"/g) ?? []).length, 4);
  assert.doesNotMatch(html, /href="[^"]*samples\//);
  assert.match(html, /alt="Home page preview for Cedarline Painting Co\./);
  assert.match(html, /alt="Home page preview for Stillwater Movement Studio/);
  assert.match(html, /alt="Home page preview for Copperline Instrument Care/);
  assert.match(html, /alt="Home page preview for Pineglass Batch Support/);
});

test("sample gallery images are local WebP files under 60 KB", () => {
  for (const image of ["cedarline", "stillwater", "copperline", "pineglass"]) {
    const path = resolve(
      process.cwd(),
      "public/website-package/samples",
      `${image}.webp`,
    );
    const bytes = readFileSync(path);
    assert.ok(statSync(path).size < 60_000, `${image} is under 60 KB`);
    assert.equal(bytes.toString("ascii", 0, 4), "RIFF");
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
});

test("package terms contain the amended add-on, rights, revision, publication and refund details", () => {
  const html = renderToStaticMarkup(WebsitePackageTermsPage());
  for (const copy of [
    "includes one written revision, and is a separate order under these terms",
    "create or imply certifications",
    "We use assets you own or are licensed to use, or an original text or design treatment.",
    "is not started under this order.",
    "you decide whether and where to publish the files.",
    "about 5–10 business days after it is issued, depending on your bank.",
    "Stripe’s refund timing guidance",
  ])
    assert.ok(html.includes(copy), `expected terms copy: ${copy}`);
});

test("package intake sends both SES messages once and leaves payment unverified", async (context) => {
  const env = {
    NODE_ENV: "test",
    TURNSTILE_SECRET_KEY: "",
    SUPPORT_SESSION_SECRET:
      "fixture-inquiry-signing-key-at-least-32-characters",
    SUPPORT_SES_SMTP_HOST: "smtp.example.invalid",
    SUPPORT_SES_SMTP_PORT: "587",
    SUPPORT_SES_SMTP_USERNAME: "fixture-smtp-user",
    SUPPORT_SES_SMTP_PASSWORD: "fixture-smtp-password",
    SUPPORT_INQUIRY_FROM_EMAIL: "sender@example.com",
    SUPPORT_INQUIRY_TO_EMAIL: "manager@example.com",
    NETLIFY_BLOBS_CONTEXT: Buffer.from(
      JSON.stringify({
        siteID: "fixture-site",
        token: "fixture-token",
        edgeURL: "https://storage.example.invalid",
        uncachedEdgeURL: "https://storage.example.invalid",
      }),
    ).toString("base64"),
  };
  const previous = Object.fromEntries(
    Object.keys(env).map((key) => [key, process.env[key]]),
  );
  Object.assign(process.env, env);
  const records = new Map<string, { data: unknown; etag: string }>();
  const oldFetch = globalThis.fetch;
  let sequence = 0;
  let failEmails = false;
  const messages: Array<{ to: string; subject: string; text: string }> = [];
  context.mock.method(nodemailer, "createTransport", () => ({
    sendMail: async (message: {
      to: string;
      subject: string;
      text: string;
    }) => {
      messages.push(message);
      if (failEmails) throw new Error("fixture mail failure");
      return { accepted: [message.to] };
    },
    close: () => {},
  }));
  globalThis.fetch = async (input, init) => {
    const url = new URL(String(input));
    assert.equal(url.hostname, "storage.example.invalid");
    const key = url.pathname;
    const old = records.get(key);
    if (init?.method?.toLowerCase() === "get")
      return old
        ? Response.json(old.data, { headers: { etag: old.etag } })
        : new Response(null, { status: 404 });
    const headers = new Headers(init?.headers);
    if (
      (headers.get("if-none-match") === "*" && old) ||
      (headers.has("if-match") && headers.get("if-match") !== old?.etag)
    )
      return new Response(null, { status: 412 });
    const etag = `fixture-${++sequence}`;
    records.set(key, { data: JSON.parse(String(init?.body)), etag });
    return new Response(null, { headers: { etag } });
  };
  try {
    const identity = visitor(
      new Request("http://localhost:3000"),
      env.SUPPORT_SESSION_SECRET,
    );
    const data = input({ email: "owner@example.com" });
    const request = () =>
      new Request("http://localhost:3000/api/website-package/intake", {
        method: "POST",
        headers: {
          Origin: "http://localhost:3000",
          "Content-Type": "application/json",
          Cookie: `${SUPPORT_COOKIE}=${identity.value}`,
        },
        body: JSON.stringify(data),
      });
    const response = await submitPackageIntake(request());
    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.paymentStatus, "not-verified");
    assert.equal(body.notification, "accepted");
    assert.equal(body.acknowledgment, "accepted");
    assert.equal(messages.length, 2);
    const operator = messages.find(
      (message) => message.to === "manager@example.com",
    );
    const buyer = messages.find(
      (message) => message.to === "owner@example.com",
    );
    assert.ok(operator);
    assert.match(operator.text, new RegExp(body.reference));
    assert.match(operator.text, new RegExp(data.sessionId));
    assert.match(operator.text, /Example Business/);
    assert.match(operator.text, /owner@example\.com/);
    assert.match(operator.text, /fictional service/);
    assert.match(operator.text, /Attribution: post=fb-p3; heard=facebook/);
    assert.ok(buyer);
    assert.match(buyer.text, /^Bun2too's AI assistant/);
    assert.match(buyer.text, new RegExp(body.reference));
    assert.match(buyer.text, /check payment with Stripe before work starts/);
    assert.match(buyer.text, /does not confirm payment/);
    assert.match(buyer.text, /Keep this reference/);
    assert.match(buyer.text, /do not email passwords or payment details/i);
    assert.match(
      buyer.text,
      /3-business-day preview clock starts when your brief is complete/,
    );
    const retry = await submitPackageIntake(request());
    assert.equal(retry.status, 201);
    assert.equal(messages.length, 2);
    assert.equal(records.size, 2); // Saved brief and the throttle record.

    failEmails = true;
    const failedRequestId = randomUUID();
    const failedRequest = () =>
      new Request("http://localhost:3000/api/website-package/intake", {
        method: "POST",
        headers: {
          Origin: "http://localhost:3000",
          "Content-Type": "application/json",
          Cookie: `${SUPPORT_COOKIE}=${identity.value}`,
        },
        body: JSON.stringify({ ...data, requestId: failedRequestId }),
      });
    const failedResponse = await submitPackageIntake(failedRequest());
    assert.equal(failedResponse.status, 202);
    const failedBody = await failedResponse.json();
    assert.equal(failedBody.notification, "unconfirmed");
    assert.equal(failedBody.acknowledgment, "unconfirmed");
    assert.equal(failedBody.paymentStatus, "not-verified");
    const savedFailedBrief = [...records.values()].find(
      (record) =>
        (record.data as Record<string, unknown>).orderReference ===
        data.sessionId,
    );
    assert.ok(savedFailedBrief, "mail failure must not remove the saved brief");
    const countAfterFailure = messages.length;
    const failedRetry = await submitPackageIntake(failedRequest());
    assert.equal(failedRetry.status, 202);
    assert.equal(messages.length, countAfterFailure);
  } finally {
    globalThis.fetch = oldFetch;
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("package intake parser normalizes fields and enforces scope and consent", () => {
  const parsed = parsePackageIntake(input());
  assert.ok(parsed);
  assert.equal(parsed.email, "owner@example.com");
  assert.equal(parsed.website, "https://example.com/");
  assert.equal(parsed.sessionId, "cs_test_12345678901234567890");
  assert.equal(parsed.source, "fb-p3");
  assert.equal(parsePackageIntake(input({ source: "fb-ad1" }))?.source, "fb-ad1");
  assert.throws(() => parsePackageIntake(input({ source: "FB-AD1" })), /valid attribution/);
  assert.equal(parsed.howDidYouHear, "facebook");
  assert.throws(() => parsePackageIntake(input({ source: "FB-P3" })), /valid attribution/);
  assert.throws(() => parsePackageIntake(input({ howDidYouHear: "maybe" })), /valid answer/);
  assert.throws(
    () => parsePackageIntake(input({ consent: false })),
    /Agree to use/,
  );
  assert.throws(
    () => parsePackageIntake(input({ brief: "too short" })),
    /30 to 12,000/,
  );
  assert.throws(
    () => parsePackageIntake(input({ sessionId: "arbitrary-reference" })),
    /order reference/,
  );
  assert.throws(
    () => parsePackageIntake(input({ website: "javascript:alert(1)" })),
    /valid website/,
  );
  assert.equal(
    parsePackageIntake(input({ companyWebsite: "bot.example" })),
    null,
  );
  assert.equal(PACKAGE_INTAKE_MAX_BYTES, 24 * 1024);
  assert.equal(PACKAGE_INTAKE_RETENTION_MS, 90 * 86400000);
});

test("package post attribution accepts only one exact source and stays in tab storage", () => {
  const values = new Map<string, string>();
  const storage = {
    setItem: (key: string, value: string) => values.set(key, value),
    getItem: (key: string) => values.get(key) ?? null,
    removeItem: (key: string) => values.delete(key),
  };
  assert.equal(captureWebsitePackageSource("?src=fb-p4", storage), "fb-p4");
  assert.equal(readWebsitePackageSource(storage), "fb-p4");
  assert.equal(values.get(WEBSITE_PACKAGE_SOURCE_KEY), "fb-p4");
  assert.equal(captureWebsitePackageSource("", storage), undefined);
  assert.equal(captureWebsitePackageSource("?src=FB-P1", storage), undefined);
  assert.equal(readWebsitePackageSource(storage), "fb-p4");
  assert.equal(captureWebsitePackageSource("?src=fb-p1&src=fb-p2", storage), undefined);
  assert.equal(readWebsitePackageSource(storage), "fb-p4");
  assert.equal(captureWebsitePackageSource("?src=fb-ad1", storage), "fb-ad1");
  assert.equal(readWebsitePackageSource(storage), "fb-ad1");
  assert.equal(parseWebsitePackageSource("fb-p6"), undefined);
  assert.equal(parseWebsitePackageHeard("someone_told_me"), "someone_told_me");
  clearWebsitePackageSource(storage);
  assert.equal(values.has(WEBSITE_PACKAGE_SOURCE_KEY), false);
});

test("package intake save is idempotent and marks payment for manual verification", async () => {
  const records = new Map<string, { data: unknown; etag: string }>();
  const store: SupportStore = {
    async read<T>(key: string) {
      const record = records.get(key);
      return record ? { data: record.data as T, etag: record.etag } : null;
    },
    async write(key, value) {
      if (records.has(key)) return { modified: false };
      records.set(key, { data: value, etag: "fixture-etag" });
      return { modified: true, etag: "fixture-etag" };
    },
    async remove(key) {
      records.delete(key);
    },
  };
  const parsed = parsePackageIntake(input({ source: "fb-ad1" })) as PackageIntake;
  const now = 1_800_000_000_000;
  const reference = await savePackageIntake(
    store,
    "fixture-owner",
    parsed,
    now,
  );
  assert.equal(
    await savePackageIntake(store, "fixture-owner", parsed, now + 100),
    reference,
  );
  const key = [...records.keys()][0];
  assert.match(key, /^inquiries\/website-package\//);
  const record = records.get(key)!.data as Record<string, unknown>;
  assert.equal(record.paymentStatus, "not-verified");
  assert.equal(record.expiresAt, now + PACKAGE_INTAKE_RETENTION_MS);
  assert.equal(record.orderReference, parsed.sessionId);
  assert.equal(record.source, parsed.source);
  assert.equal(record.howDidYouHear, parsed.howDidYouHear);
  assert.equal(records.size, 1);
});
