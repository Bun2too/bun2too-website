import assert from "node:assert/strict";
import { test } from "node:test";
import { randomUUID } from "node:crypto";
import {
  PACKAGE_INTAKE_MAX_BYTES,
  PACKAGE_INTAKE_RETENTION_MS,
  parsePackageIntake,
  savePackageIntake,
  type PackageIntake,
} from "../src/lib/website-package-intake";
import type { SupportStore } from "../src/lib/support";
import { metadata as offerMetadata } from "../src/app/website-package/page";
import { metadata as termsMetadata } from "../src/app/website-package/terms/page";
import { metadata as thanksMetadata } from "../src/app/website-package/thanks/page";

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
    ...overrides,
  };
}

test("package routes declare noindex and nofollow metadata", () => {
  for (const metadata of [offerMetadata, termsMetadata, thanksMetadata]) {
    assert.deepEqual(metadata.robots, { index: false, follow: false });
  }
});

test("package intake parser normalizes fields and enforces scope and consent", () => {
  const parsed = parsePackageIntake(input());
  assert.ok(parsed);
  assert.equal(parsed.email, "owner@example.com");
  assert.equal(parsed.website, "https://example.com/");
  assert.equal(parsed.sessionId, "cs_test_12345678901234567890");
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
  const parsed = parsePackageIntake(input()) as PackageIntake;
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
  assert.equal(records.size, 1);
});
