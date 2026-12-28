import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Q-224: keep the existing footer path countable without adding trackers or cookies.
test("the footer links to the website builder with its source tag in a new tab", () => {
  const footer = readFileSync(
    new URL("../src/components/Footer.tsx", import.meta.url),
    "utf8",
  );
  assert.match(
    footer,
    /<Link\s+href="https:\/\/builder\.bun2too\.com\/\?src=site-footer"\s+target="_blank"\s+rel="noopener noreferrer"\s*>\s*Website builder\s*<\/Link>/,
  );
});
